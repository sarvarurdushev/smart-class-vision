import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BrowserRouter, Routes, Route } from "react-router-dom"

import { AuthProvider } from "@/lib/auth"
import { Toaster } from "@/components/ui/sonner"

import Landing from "@/pages/Landing"
import About from "@/pages/About"

import AdminLayout from "@/layouts/AdminLayout"
import AdminDashboard from "@/pages/admin/Dashboard"
import AdminBranches from "@/pages/admin/Branches"
import AdminClassrooms from "@/pages/admin/Classrooms"
import AdminTeachers from "@/pages/admin/Teachers"
import AdminStudents from "@/pages/admin/Students"
import AdminParents from "@/pages/admin/Parents"

import TeacherLayout from "@/layouts/TeacherLayout"
import TeacherOverview from "@/pages/teacher/Overview"
import TeacherClassrooms from "@/pages/teacher/Classrooms"
import TeacherFeedback from "@/pages/teacher/Feedback"
import TeacherAnalytics from "@/pages/teacher/Analytics"

import MonitorLayout from "@/layouts/MonitorLayout"
import MonitorLiveFeed from "@/pages/monitor/LiveFeed"
import MonitorDashboard from "@/pages/monitor/Dashboard"

import ParentLayout from "@/layouts/ParentLayout"
import ParentDashboard from "@/pages/parent/Dashboard"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/about" element={<About />} />

            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="branches" element={<AdminBranches />} />
              <Route path="classrooms" element={<AdminClassrooms />} />
              <Route path="teachers" element={<AdminTeachers />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="parents" element={<AdminParents />} />
            </Route>

            <Route path="/teacher" element={<TeacherLayout />}>
              <Route index element={<TeacherOverview />} />
              <Route path="classrooms" element={<TeacherClassrooms />} />
              <Route path="feedback" element={<TeacherFeedback />} />
              <Route path="analytics" element={<TeacherAnalytics />} />
            </Route>

            <Route path="/monitor" element={<MonitorLayout />}>
              <Route index element={<MonitorLiveFeed />} />
              <Route path="dashboard" element={<MonitorDashboard />} />
            </Route>

            <Route path="/parent" element={<ParentLayout />}>
              <Route index element={<ParentDashboard />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster richColors closeButton />
      </AuthProvider>
    </QueryClientProvider>
  )
}
