import { createClient } from "@supabase/supabase-js";

// Retrieve config from env variables with fallback support
const env = (import.meta as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || "https://hipuopboraowxgvrixur.supabase.co";
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhpcHVvcGJvcmFvd3hndnJpeHVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3NzA1NjQsImV4cCI6MjA5NzM0NjU2NH0.OeBZqzRKkIJUDw9t4E3OBOv9_KFgPpJOs2-y4Ulj5cM";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Robust Supabase Operations with fallback to local storage
 * This ensures the app compiles and is fully operational even if tables do not exist yet.
 */
export const supabaseService = {
  // Sync wrapper to check if we can connect to Supabase
  async testConnection(): Promise<boolean> {
    try {
      const { data, error } = await supabase.from("_dummy_table_check").select("*").limit(1);
      if (error && error.code === "PGRST116") {
        return true; // connected but table empty or not exist
      }
      return !error;
    } catch {
      return false;
    }
  },

  // 1. Manage Grades
  async getGrades(fallback: any[]): Promise<any[]> {
    try {
      const { data, error } = await supabase.from("grades").select("*").order("name");
      if (error) throw error;
      // Return exactly what is in Supabase DB (can be empty array if user cleared it)
      return data || [];
    } catch (err) {
      console.warn("Supabase load grades failed, using fallback:", err);
      const cached = localStorage.getItem("db_grades");
      return cached ? JSON.parse(cached) : fallback;
    }
  },

  async saveGrade(grade: any): Promise<boolean> {
    // save locally first
    const cached = localStorage.getItem("db_grades");
    const grades = cached ? JSON.parse(cached) : [];
    const idx = grades.findIndex((g: any) => g.id === grade.id);
    if (idx !== -1) {
      grades[idx] = grade;
    } else {
      grades.push(grade);
    }
    localStorage.setItem("db_grades", JSON.stringify(grades));

    try {
      const { error } = await supabase.from("grades").upsert(grade);
      return !error;
    } catch (err) {
      console.error("Supabase upsert grade error:", err);
      return false;
    }
  },

  async deleteGrade(id: string): Promise<boolean> {
    const cached = localStorage.getItem("db_grades");
    if (cached) {
      const grades = JSON.parse(cached).filter((g: any) => g.id !== id);
      localStorage.setItem("db_grades", JSON.stringify(grades));
    }
    try {
      const { error } = await supabase.from("grades").delete().eq("id", id);
      return !error;
    } catch (err) {
      console.error("Supabase delete grade error:", err);
      return false;
    }
  },

  // 2. Manage Classes
  async getClasses(fallback: any[]): Promise<any[]> {
    try {
      const { data, error } = await supabase.from("classes").select("*").order("name");
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn("Supabase load classes failed, using fallback:", err);
      const cached = localStorage.getItem("db_classes");
      return cached ? JSON.parse(cached) : fallback;
    }
  },

  async saveClass(cls: any): Promise<boolean> {
    const cached = localStorage.getItem("db_classes");
    const classes = cached ? JSON.parse(cached) : [];
    const idx = classes.findIndex((c: any) => c.id === cls.id);
    if (idx !== -1) {
      classes[idx] = cls;
    } else {
      classes.push(cls);
    }
    localStorage.setItem("db_classes", JSON.stringify(classes));

    try {
      const { error } = await supabase.from("classes").upsert(cls);
      return !error;
    } catch (err) {
      console.error("Supabase upsert class error:", err);
      return false;
    }
  },

  async deleteClass(id: string): Promise<boolean> {
    const cached = localStorage.getItem("db_classes");
    if (cached) {
      const classes = JSON.parse(cached).filter((c: any) => c.id !== id);
      localStorage.setItem("db_classes", JSON.stringify(classes));
    }
    try {
      const { error } = await supabase.from("classes").delete().eq("id", id);
      return !error;
    } catch (err) {
      console.error("Supabase delete class error:", err);
      return false;
    }
  },

  // 3. Manage Students
  async getStudents(fallback: any[]): Promise<any[]> {
    try {
      const { data, error } = await supabase.from("students").select("*").order("points", { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn("Supabase load students failed, using fallback:", err);
      const cached = localStorage.getItem("db_students");
      return cached ? JSON.parse(cached) : fallback;
    }
  },

  async saveStudent(student: any): Promise<boolean> {
    const cached = localStorage.getItem("db_students");
    const students = cached ? JSON.parse(cached) : [];
    const idx = students.findIndex((s: any) => s.id === student.id);
    if (idx !== -1) {
      students[idx] = student;
    } else {
      students.push(student);
    }
    localStorage.setItem("db_students", JSON.stringify(students));

    try {
      const { error } = await supabase.from("students").upsert(student);
      return !error;
    } catch (err) {
      console.error("Supabase upsert student error:", err);
      return false;
    }
  },

  // 4. Manage Poems Sáng tác
  async getPoems(fallback: any[]): Promise<any[]> {
    try {
      const { data, error } = await supabase.from("poems").select("*").order("id", { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn("Supabase load poems failed, using fallback:", err);
      const cached = localStorage.getItem("db_poems");
      return cached ? JSON.parse(cached) : fallback;
    }
  },

  async savePoem(poem: any): Promise<boolean> {
    const cached = localStorage.getItem("db_poems");
    const poems = cached ? JSON.parse(cached) : [];
    const idx = poems.findIndex((p: any) => p.id === poem.id);
    if (idx !== -1) {
      poems[idx] = poem;
    } else {
      poems.unshift(poem);
    }
    localStorage.setItem("db_poems", JSON.stringify(poems));

    try {
      const { error } = await supabase.from("poems").upsert(poem);
      return !error;
    } catch (err) {
      console.error("Supabase upsert poem error:", err);
      return false;
    }
  },

  // 6. Manage Academic Years
  async getAcademicYears(fallback: any[]): Promise<any[]> {
    try {
      const { data, error } = await supabase.from("academic_years").select("*").order("name");
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn("Supabase load academic_years failed, using fallback:", err);
      const cached = localStorage.getItem("db_academic_years");
      return cached ? JSON.parse(cached) : fallback;
    }
  },

  async saveAcademicYear(ay: any): Promise<boolean> {
    const cached = localStorage.getItem("db_academic_years");
    const ays = cached ? JSON.parse(cached) : [];
    const idx = ays.findIndex((item: any) => item.id === ay.id);
    if (idx !== -1) {
      ays[idx] = ay;
    } else {
      ays.push(ay);
    }
    localStorage.setItem("db_academic_years", JSON.stringify(ays));

    try {
      const { error } = await supabase.from("academic_years").upsert(ay);
      return !error;
    } catch (err) {
      console.error("Supabase upsert academic_year error:", err);
      return false;
    }
  },

  async deleteAcademicYear(id: string): Promise<boolean> {
    const cached = localStorage.getItem("db_academic_years");
    if (cached) {
      const ays = JSON.parse(cached).filter((item: any) => item.id !== id);
      localStorage.setItem("db_academic_years", JSON.stringify(ays));
    }
    try {
      const { error } = await supabase.from("academic_years").delete().eq("id", id);
      return !error;
    } catch (err) {
      console.error("Supabase delete academic_year error:", err);
      return false;
    }
  },

  // 7. Manage Game Links
  async getGameLinks(fallback: any[]): Promise<any[]> {
    try {
      const { data, error } = await supabase.from("game_links").select("*").order("createdAt", { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn("Supabase load game_links failed, using fallback:", err);
      const cached = localStorage.getItem("db_game_links");
      return cached ? JSON.parse(cached) : fallback;
    }
  },

  async saveGameLink(gl: any): Promise<boolean> {
    const cached = localStorage.getItem("db_game_links");
    const gls = cached ? JSON.parse(cached) : [];
    const idx = gls.findIndex((item: any) => item.id === gl.id);
    if (idx !== -1) {
      gls[idx] = gl;
    } else {
      gls.unshift(gl);
    }
    localStorage.setItem("db_game_links", JSON.stringify(gls));

    try {
      const { error } = await supabase.from("game_links").upsert(gl);
      return !error;
    } catch (err) {
      console.error("Supabase upsert game_link error:", err);
      return false;
    }
  },

  async deleteGameLink(id: string): Promise<boolean> {
    const cached = localStorage.getItem("db_game_links");
    if (cached) {
      const gls = JSON.parse(cached).filter((item: any) => item.id !== id);
      localStorage.setItem("db_game_links", JSON.stringify(gls));
    }
    try {
      const { error } = await supabase.from("game_links").delete().eq("id", id);
      return !error;
    } catch (err) {
      console.error("Supabase delete game_link error:", err);
      return false;
    }
  },

  // 8. Manage Lesson Videos
  async getLessonVideos(fallback: any[]): Promise<any[]> {
    try {
      const { data, error } = await supabase.from("lesson_videos").select("*").order("createdAt", { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn("Supabase load lesson_videos failed, using fallback:", err);
      const cached = localStorage.getItem("db_lesson_videos");
      return cached ? JSON.parse(cached) : fallback;
    }
  },

  async saveLessonVideo(lv: any): Promise<boolean> {
    const cached = localStorage.getItem("db_lesson_videos");
    const lvs = cached ? JSON.parse(cached) : [];
    const idx = lvs.findIndex((item: any) => item.id === lv.id);
    if (idx !== -1) {
      lvs[idx] = lv;
    } else {
      lvs.unshift(lv);
    }
    localStorage.setItem("db_lesson_videos", JSON.stringify(lvs));

    try {
      const { error } = await supabase.from("lesson_videos").upsert(lv);
      return !error;
    } catch (err) {
      console.error("Supabase upsert lesson_video error:", err);
      return false;
    }
  },

  async deleteLessonVideo(id: string): Promise<boolean> {
    const cached = localStorage.getItem("db_lesson_videos");
    if (cached) {
      const lvs = JSON.parse(cached).filter((item: any) => item.id !== id);
      localStorage.setItem("db_lesson_videos", JSON.stringify(lvs));
    }
    try {
      const { error } = await supabase.from("lesson_videos").delete().eq("id", id);
      return !error;
    } catch (err) {
      console.error("Supabase delete lesson_video error:", err);
      return false;
    }
  },

  // 9. Manage Exam Papers
  async getExamPapers(fallback: any[]): Promise<any[]> {
    try {
      const { data, error } = await supabase.from("exam_papers").select("*").order("createdAt", { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn("Supabase load exam_papers failed, using fallback:", err);
      const cached = localStorage.getItem("db_exam_papers");
      return cached ? JSON.parse(cached) : fallback;
    }
  },

  async saveExamPaper(ep: any): Promise<boolean> {
    const cached = localStorage.getItem("db_exam_papers");
    const eps = cached ? JSON.parse(cached) : [];
    const idx = eps.findIndex((item: any) => item.id === ep.id);
    if (idx !== -1) {
      eps[idx] = ep;
    } else {
      eps.unshift(ep);
    }
    localStorage.setItem("db_exam_papers", JSON.stringify(eps));

    try {
      const { error } = await supabase.from("exam_papers").upsert(ep);
      return !error;
    } catch (err) {
      console.error("Supabase upsert exam_paper error:", err);
      return false;
    }
  },

  async deleteExamPaper(id: string): Promise<boolean> {
    const cached = localStorage.getItem("db_exam_papers");
    if (cached) {
      const eps = JSON.parse(cached).filter((item: any) => item.id !== id);
      localStorage.setItem("db_exam_papers", JSON.stringify(eps));
    }
    try {
      const { error } = await supabase.from("exam_papers").delete().eq("id", id);
      return !error;
    } catch (err) {
      console.error("Supabase delete exam_paper error:", err);
      return false;
    }
  },

  // Seed Supabase with initial data
  async seedSupabase(initialGrades: any[], initialClasses: any[], initialStudents: any[], initialPoems: any[]): Promise<{ success: boolean; logs: string[] }> {
    const logs: string[] = [];
    try {
      logs.push("Bắt đầu khởi tạo dữ liệu mẫu lên Supabase...");
      
      logs.push("Khởi sinh danh mục Khối học ('grades')...");
      const { error: eG } = await supabase.from("grades").upsert(initialGrades);
      if (eG) throw new Error(`grades table seeding failed: ${eG.message}`);

      logs.push("Đồng bộ danh sách Lớp học ('classes')...");
      const { error: eC } = await supabase.from("classes").upsert(initialClasses);
      if (eC) throw new Error(`classes table seeding failed: ${eC.message}`);

      logs.push("Đồng bộ hồ sơ Học Sinh ('students')...");
      const { error: eS } = await supabase.from("students").upsert(initialStudents);
      if (eS) throw new Error(`students table seeding failed: ${eS.message}`);

      logs.push("Lưu trữ danh sách tác phẩm sáng tác ('poems')...");
      const { error: eP } = await supabase.from("poems").upsert(initialPoems);
      if (eP) throw new Error(`poems table seeding failed: ${eP.message}`);

      logs.push("Hoàn thành đồng bộ cấu trúc dữ liệu lên Supabase tuyệt vời!");
      return { success: true, logs };
    } catch (err: any) {
      logs.push(`🔴 Thất bại: ${err.message || err}`);
      return { success: false, logs };
    }
  },

  // 5. Submit Exams
  async submitExam(examResult: any): Promise<boolean> {
    try {
      const { error } = await supabase.from("exam_submissions").insert(examResult);
      return !error;
    } catch (err) {
      console.error("Supabase insert exam submission error:", err);
      // save to local log
      const cached = localStorage.getItem("exam_submissions") || "[]";
      const submissions = JSON.parse(cached);
      submissions.push(examResult);
      localStorage.setItem("exam_submissions", JSON.stringify(submissions));
      return false;
    }
  }
};
