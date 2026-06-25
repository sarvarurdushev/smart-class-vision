-- ============================================================
-- SmartClass Vision — Initial Schema
-- ============================================================

-- Enable uuid-ossp for gen_random_uuid() (already available in pg 13+)

-- ─── Helper: auto-update updated_at ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ─── profiles ─────────────────────────────────────────────────────────────────
-- One-to-one extension of auth.users.
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL DEFAULT '',
  role        TEXT NOT NULL DEFAULT 'parent'
                  CHECK (role IN ('admin', 'teacher', 'parent')),
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by owner" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Profiles are updatable by owner" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ─── branches ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS branches (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  address     TEXT,
  city        TEXT,
  country     TEXT NOT NULL DEFAULT 'Uzbekistan',
  phone       TEXT,
  email       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_branches_name ON branches (name);

CREATE TRIGGER branches_updated_at
  BEFORE UPDATE ON branches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Branches are readable by authenticated users" ON branches
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Branches are writable by admins" ON branches
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ─── classrooms ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS classrooms (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id       UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  grade_level     TEXT,
  academic_year   TEXT NOT NULL DEFAULT '2024-2025',
  capacity        INTEGER NOT NULL DEFAULT 30
                    CHECK (capacity > 0),
  room_number     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_classrooms_branch ON classrooms (branch_id);

CREATE TRIGGER classrooms_updated_at
  BEFORE UPDATE ON classrooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE classrooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Classrooms readable by authenticated users" ON classrooms
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Classrooms writable by admins" ON classrooms
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ─── teachers ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS teachers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  branch_id   UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  subject     TEXT,
  phone       TEXT,
  hire_date   DATE,
  status      TEXT NOT NULL DEFAULT 'active'
                  CHECK (status IN ('active', 'inactive')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_teachers_branch ON teachers (branch_id);
CREATE INDEX idx_teachers_email ON teachers (email);

CREATE TRIGGER teachers_updated_at
  BEFORE UPDATE ON teachers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers readable by authenticated users" ON teachers
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Teachers writable by admins" ON teachers
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ─── teacher_classrooms (many-to-many) ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS teacher_classrooms (
  teacher_id    UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  classroom_id  UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  is_primary    BOOLEAN NOT NULL DEFAULT FALSE,
  assigned_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (teacher_id, classroom_id)
);

ALTER TABLE teacher_classrooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teacher classrooms readable by authenticated" ON teacher_classrooms
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Teacher classrooms writable by admins" ON teacher_classrooms
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ─── students ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id    UUID REFERENCES classrooms(id) ON DELETE SET NULL,
  full_name       TEXT NOT NULL,
  date_of_birth   DATE,
  gender          TEXT CHECK (gender IN ('male', 'female', 'other')),
  student_code    TEXT UNIQUE,
  nationality     TEXT DEFAULT 'Uzbek',
  notes           TEXT,
  status          TEXT NOT NULL DEFAULT 'active'
                      CHECK (status IN ('active', 'inactive', 'graduated', 'transferred')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_students_classroom ON students (classroom_id);
CREATE INDEX idx_students_code ON students (student_code);

CREATE TRIGGER students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students readable by authenticated users" ON students
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Students writable by admins and teachers" ON students
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

-- ─── parent_students ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS parent_students (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  student_id      UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  relationship    TEXT NOT NULL DEFAULT 'parent'
                      CHECK (relationship IN ('parent', 'guardian', 'grandparent', 'sibling', 'other')),
  is_primary      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (parent_id, student_id)
);

CREATE INDEX idx_parent_students_parent ON parent_students (parent_id);
CREATE INDEX idx_parent_students_student ON parent_students (student_id);

ALTER TABLE parent_students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can see their own links" ON parent_students
  FOR SELECT USING (auth.uid() = parent_id);

CREATE POLICY "Admins can manage all parent links" ON parent_students
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ─── attendance ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  classroom_id  UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  date          DATE NOT NULL,
  status        TEXT NOT NULL
                    CHECK (status IN ('present', 'absent', 'late', 'excused')),
  notes         TEXT,
  recorded_by   UUID REFERENCES teachers(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, classroom_id, date)
);

CREATE INDEX idx_attendance_student ON attendance (student_id);
CREATE INDEX idx_attendance_classroom ON attendance (classroom_id);
CREATE INDEX idx_attendance_date ON attendance (date);

ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Attendance readable by teachers and admins" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Attendance writable by teachers and admins" ON attendance
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

-- Parents can see attendance for their children
CREATE POLICY "Parents can read attendance for their children" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM parent_students ps
      WHERE ps.parent_id = auth.uid()
        AND ps.student_id = attendance.student_id
    )
  );

-- ─── feedback ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS feedback (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  teacher_id    UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  classroom_id  UUID REFERENCES classrooms(id) ON DELETE SET NULL,
  content       TEXT NOT NULL,
  category      TEXT NOT NULL DEFAULT 'general'
                    CHECK (category IN ('academic', 'behavioral', 'social', 'general')),
  sentiment     TEXT NOT NULL DEFAULT 'neutral'
                    CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  is_shared_with_parent BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_feedback_student ON feedback (student_id);
CREATE INDEX idx_feedback_teacher ON feedback (teacher_id);
CREATE INDEX idx_feedback_created ON feedback (created_at DESC);

CREATE TRIGGER feedback_updated_at
  BEFORE UPDATE ON feedback
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Feedback readable by teachers and admins" ON feedback
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Feedback writable by teachers" ON feedback
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Parents can read shared feedback for their children" ON feedback
  FOR SELECT USING (
    is_shared_with_parent = TRUE AND
    EXISTS (
      SELECT 1 FROM parent_students ps
      WHERE ps.parent_id = auth.uid()
        AND ps.student_id = feedback.student_id
    )
  );

-- ─── analytics ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS analytics (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id        UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  student_id          UUID REFERENCES students(id) ON DELETE CASCADE,
  date                DATE NOT NULL,
  session_start       TIMESTAMPTZ,
  session_end         TIMESTAMPTZ,
  attention_score     NUMERIC(5,2) CHECK (attention_score >= 0 AND attention_score <= 100),
  engagement_score    NUMERIC(5,2) CHECK (engagement_score >= 0 AND engagement_score <= 100),
  emotion_happy       NUMERIC(5,2) CHECK (emotion_happy >= 0 AND emotion_happy <= 100),
  emotion_neutral     NUMERIC(5,2) CHECK (emotion_neutral >= 0 AND emotion_neutral <= 100),
  emotion_confused    NUMERIC(5,2) CHECK (emotion_confused >= 0 AND emotion_confused <= 100),
  emotion_sad         NUMERIC(5,2) CHECK (emotion_sad >= 0 AND emotion_sad <= 100),
  emotion_surprised   NUMERIC(5,2) CHECK (emotion_surprised >= 0 AND emotion_surprised <= 100),
  session_duration    INTEGER,           -- seconds
  ai_insights         TEXT,              -- JSON string of AI-generated insights
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_analytics_classroom ON analytics (classroom_id);
CREATE INDEX idx_analytics_student ON analytics (student_id);
CREATE INDEX idx_analytics_date ON analytics (date DESC);

ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Analytics readable by teachers and admins" ON analytics
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Analytics writable by system" ON analytics
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Parents can read analytics for their children" ON analytics
  FOR SELECT USING (
    student_id IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM parent_students ps
      WHERE ps.parent_id = auth.uid()
        AND ps.student_id = analytics.student_id
    )
  );

-- ─── Automatic profile creation on signup ─────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'parent')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
