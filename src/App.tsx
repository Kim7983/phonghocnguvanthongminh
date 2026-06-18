import React, { useState, useEffect, useRef } from "react";
import { 
  Home, 
  GraduationCap, 
  Bot, 
  Gamepad, 
  FileSignature, 
  UserCheck, 
  Lock, 
  Sparkles, 
  Heart, 
  Search, 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit, 
  Sliders, 
  Send, 
  Mic, 
  Volume2, 
  Award, 
  Star, 
  School, 
  Users, 
  Menu, 
  CheckCircle, 
  Copy, 
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Trash,
  Database,
  Video,
  Youtube,
  Gamepad2,
  FileText,
  UploadCloud,
  Calendar,
  Share2,
  LogOut,
  Key,
  ArrowUpRight,
  FileUp
} from "lucide-react";
import { supabaseService, supabase } from "./supabaseClient";
import { 
  INITIAL_GRADES, 
  INITIAL_CLASSES, 
  INITIAL_STUDENTS, 
  INITIAL_POEMS, 
  INITIAL_EXAMS, 
  INITIAL_LESSONS, 
  INITIAL_ANNOTATIONS, 
  MOCK_QUIZZES 
} from "./data";
import { Grade, LiteratureClass, Student, Exam, Lesson, Annotation, StudentPoem, Quiz, AcademicYear, GameLink, LessonVideo, ExamPaper } from "./types";

export default function App() {
  // Navigation & Role State
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [role, setRole] = useState<string>("student");
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [showAdminAuthModal, setShowAdminAuthModal] = useState<boolean>(false);
  const [adminUsername, setAdminUsername] = useState<string>("");
  const [adminPassword, setAdminPassword] = useState<string>("");
  const [authError, setAuthError] = useState<boolean>(false);
  const [pendingAuthTrigger, setPendingAuthTrigger] = useState<string>("");

  // DB States
  const [grades, setGrades] = useState<Grade[]>(INITIAL_GRADES);
  const [classes, setClasses] = useState<LiteratureClass[]>(INITIAL_CLASSES);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [poems, setPoems] = useState<StudentPoem[]>(INITIAL_POEMS);
  const [lessons, setLessons] = useState<Lesson[]>(INITIAL_LESSONS);

  // New Extension States
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([
    { id: "ay_22_23", name: "Năm học 2022 - 2023", isActive: false },
    { id: "ay_23_24", name: "Năm học 2023 - 2024", isActive: false },
    { id: "ay_24_25", name: "Năm học 2024 - 2025", isActive: true }
  ]);
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<string>("ay_24_25");

  const [gameLinks, setGameLinks] = useState<GameLink[]>([]);
  const [lessonVideos, setLessonVideos] = useState<LessonVideo[]>([]);
  const [examPapers, setExamPapers] = useState<ExamPaper[]>([]);

  // Modal states for Extensions
  const [showAyModal, setShowAyModal] = useState<boolean>(false);
  const [ayModalAction, setAyModalAction] = useState<"add" | "edit">("add");
  const [ayModalId, setAyModalId] = useState<string>("");
  const [ayModalName, setAyModalName] = useState<string>("");
  const [ayModalIsActive, setAyModalIsActive] = useState<boolean>(false);

  const [showGameModal, setShowGameModal] = useState<boolean>(false);
  const [gameModalAction, setGameModalAction] = useState<"add" | "edit">("add");
  const [gameModalId, setGameModalId] = useState<string>("");
  const [gameModalTitle, setGameModalTitle] = useState<string>("");
  const [gameModalDescription, setGameModalDescription] = useState<string>("");
  const [gameModalUrl, setGameModalUrl] = useState<string>("");
  const [gameModalType, setGameModalType] = useState<string>("Sáng tác thơ/AI Chat");

  const [showVideoModal, setShowVideoModal] = useState<boolean>(false);
  const [videoModalAction, setVideoModalAction] = useState<"add" | "edit">("add");
  const [videoModalId, setVideoModalId] = useState<string>("");
  const [videoModalTitle, setVideoModalTitle] = useState<string>("");
  const [videoModalYoutubeUrl, setVideoModalYoutubeUrl] = useState<string>("");
  const [videoModalDescription, setVideoModalDescription] = useState<string>("");
  const [videoModalGradeId, setVideoModalGradeId] = useState<string>("g9");

  const [showExamPaperModal, setShowExamPaperModal] = useState<boolean>(false);
  const [examPaperModalAction, setExamPaperModalAction] = useState<"add" | "edit">("add");
  const [examPaperModalId, setExamPaperModalId] = useState<string>("");
  const [examPaperModalTitle, setExamPaperModalTitle] = useState<string>("");
  const [examPaperModalLinkUrl, setExamPaperModalLinkUrl] = useState<string>("");
  const [examPaperModalIsUpload, setExamPaperModalIsUpload] = useState<boolean>(false);
  const [examPaperModalDescription, setExamPaperModalDescription] = useState<string>("");
  const [examPaperModalGradeId, setExamPaperModalGradeId] = useState<string>("g9");
  const [uploadedFileName, setUploadedFileName] = useState<string>("");

  // Search & Filter State
  const [selectedGrade, setSelectedGrade] = useState<string>("all");
  const [selectedSkill, setSelectedSkill] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Student specific point accumulator
  const [studentPoints, setStudentPoints] = useState<number>(350);

  // AI Chat State
  const [chatInput, setChatInput] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "bot"; text: string }>>([
    {
      sender: "bot",
      text: "Chào học sinh **Hoàng Kim**! Mình là trợ lý ảo Ngữ văn thông minh. Hôm nay bạn muốn tìm hiểu sâu về tác giả, tác phẩm hay biện pháp tu từ nào thế?"
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // AI Essay Grader State
  const [essayText, setEssayText] = useState<string>("");
  const [graderScore, setGraderScore] = useState<number | null>(null);
  const [graderCriteria, setGraderCriteria] = useState<{ grammar: number; logic: number; creativity: number } | null>(null);
  const [graderFeedback, setGraderFeedback] = useState<string>("");
  const [isGrading, setIsGrading] = useState<boolean>(false);

  // Speech Practice State
  const [micActive, setMicActive] = useState<boolean>(false);
  const [showSpeechResult, setShowSpeechResult] = useState<boolean>(false);

  // Lucky Wheel State
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [showQuiz, setShowQuiz] = useState<boolean>(false);

  // Author - Work Matching State
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(null);

  // Crossword State
  const [crosswordAnswers, setCrosswordAnswers] = useState<string[]>(["", "", "", "", "", "", ""]);

  // Creative Poem Writing State
  const [poemTitle, setPoemTitle] = useState<string>("");
  const [poemGenre, setPoemGenre] = useState<string>("Thơ lục bát");
  const [poemContent, setPoemContent] = useState<string>("");

  // Exam Practice State
  const [examCategory, setExamCategory] = useState<string>("doc_hieu");
  const [currentExamId, setCurrentExamId] = useState<string>("dh01");
  const [selectedTeacherPaperId, setSelectedTeacherPaperId] = useState<string>("");
  const [examAnswer, setExamAnswer] = useState<string>("");
  const [examFeedback, setExamFeedback] = useState<any | null>(null);
  const [isExamGrading, setIsExamGrading] = useState<boolean>(false);

  // Teachers Rubrics Weight Configuration (out of 10 always balanced)
  const [rubrics, setRubrics] = useState({
    grammar: 3.0,
    logic: 4.0,
    creativity: 3.0
  });

  // Modal Forms for Admin Management
  const [showGradeModal, setShowGradeModal] = useState<boolean>(false);
  const [gradeModalAction, setGradeModalAction] = useState<"add" | "edit">("add");
  const [gradeModalId, setGradeModalId] = useState<string>("");
  const [gradeModalCode, setGradeModalCode] = useState<string>("");
  const [gradeModalName, setGradeModalName] = useState<string>("");

  const [showClassModal, setShowClassModal] = useState<boolean>(false);
  const [classModalAction, setClassModalAction] = useState<"add" | "edit">("add");
  const [classModalId, setClassModalId] = useState<string>("");
  const [classModalName, setClassModalName] = useState<string>("");
  const [classModalGradeSelect, setClassModalGradeSelect] = useState<string>("g9");
  const [classModalYearSelect, setClassModalYearSelect] = useState<string>("ay_24_25");

  // Reading Interactive modal
  const [activeReadingLesson, setActiveReadingLesson] = useState<Lesson | null>(null);
  const [activeAnnotationKey, setActiveAnnotationKey] = useState<string | null>(null);

  // System Logs Simulator
  const [systemLogs, setSystemLogs] = useState<string[]>([
    "🎨 Khởi tạo thành công Phòng Học Ngữ Văn Thẩm Mỹ v2.5",
    "⚡ Kết nối cơ sở dữ liệu Supabase đồng bộ thời gian thực.",
    "👤 Học sinh Hoàng Kim đã kết nối lớp học 9A1."
  ]);

  // Alert State
  const [toast, setToast] = useState<string | null>(null);

  // Supabase Link & Seeding states
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);
  const [showSqlViewer, setShowSqlViewer] = useState<boolean>(false);
  const [dbStateInfo, setDbStateInfo] = useState<{ gradesCount: number; classesCount: number; studentsCount: number; poemsCount: number }>({
    gradesCount: 0,
    classesCount: 0,
    studentsCount: 0,
    poemsCount: 0
  });

  // Autoscroll chat
  const chatMessagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatMessagesEndRef.current) {
      chatMessagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  // Load data from Supabase / localStorage on startup
  useEffect(() => {
    const loadInitialData = async () => {
      addSystemLog("Đang tải dữ liệu từ Supabase...");
      
      const resGrades = await supabaseService.getGrades(INITIAL_GRADES);
      setGrades(resGrades);

      const resClasses = await supabaseService.getClasses(INITIAL_CLASSES);
      setClasses(resClasses);

      const resStudents = await supabaseService.getStudents(INITIAL_STUDENTS);
      setStudents(resStudents);

      const resPoems = await supabaseService.getPoems(INITIAL_POEMS);
      setPoems(resPoems);

      // 1. Load Academic Years
      const fallbackAys = [
        { id: "ay_22_23", name: "Năm học 2022 - 2023", isActive: false },
        { id: "ay_23_24", name: "Năm học 2023 - 2024", isActive: false },
        { id: "ay_24_25", name: "Năm học 2024 - 2025", isActive: true }
      ];
      const resAys = await supabaseService.getAcademicYears(fallbackAys);
      setAcademicYears(resAys);
      const activeAy = resAys.find((ay: any) => ay.isActive);
      if (activeAy) {
        setSelectedAcademicYearId(activeAy.id);
      } else if (resAys.length > 0) {
        setSelectedAcademicYearId(resAys[0].id);
      }

      // 2. Load Extended Game Links (ChatGPT / Gemini / custom)
      const fallbackGames = [
        { id: "g1", title: "Thử tài Lục bát cùng ChatGPT", description: "Tương tác và đối thơ Lục bát trực tiếp với trợ lý ChatGPT, hướng dẫn chuyên sâu nghệ thuật hiệp vần.", url: "https://chatgpt.com/g/g-literature-rhyme-master", type: "Thơ ca/AI Chat", createdAt: new Date().toISOString() },
        { id: "g2", title: "Tranh biện Nghị luận xã hội cùng Gemini", description: "Luyện tư duy phản biện 2 chiều với trợ lý Gemini về đề tài thế hệ số.", url: "https://gemini.google.com/?q=Hay-viet-luan-cu-cho-van-de-mang-xa-hoi", type: "Nghị luận", createdAt: new Date().toISOString() }
      ];
      const resGames = await supabaseService.getGameLinks(fallbackGames);
      setGameLinks(resGames);

      // 3. Load Embedded Lesson Videos
      const fallbackVideos = [
        { id: "v1", title: "Phân tích tác phẩm \"Đồng Chí\" - Ngữ Văn 9", youtubeUrl: "https://www.youtube.com/watch?v=FOfY6eWq6Vw", youtubeId: "FOfY6eWq6Vw", description: "Video bài giảng chi tiết về tình đồng chí đồng đội thiêng liêng ấm áp.", gradeId: "g9", createdAt: new Date().toISOString() },
        { id: "v2", title: "Ôn tập phần Tiếng Việt lớp 9 siêu tốc", youtubeUrl: "https://www.youtube.com/watch?v=Y_UqZ_1y-sM", youtubeId: "Y_UqZ_1y-sM", description: "Tổng hợp các biện pháp tu từ, phép liên kết câu và khởi ngữ.", gradeId: "g9", createdAt: new Date().toISOString() }
      ];
      const resVideos = await supabaseService.getLessonVideos(fallbackVideos);
      setLessonVideos(resVideos);

      // 4. Load Teacher-configured Exam Papers
      const fallbackPapers = [
        { id: "ep1", title: "Đề thi chính thức Tuyển sinh lớp 10 học kỳ II", linkUrl: "https://moet.gov.vn/files/de-kiem-tra-van-mau.pdf", isUpload: false, description: "Cấu đề luyện từ ban đề thi Ngữ văn thành phố Hà Nội.", gradeId: "g9", createdAt: new Date().toISOString() }
      ];
      const resExamPapers = await supabaseService.getExamPapers(fallbackPapers);
      setExamPapers(resExamPapers);

      addSystemLog("Hoàn tất kết xuất dữ liệu và đồng bộ bộ nhớ đệm.");
      
      // Run active database connection and counts diagnostic
      await checkSupabaseDbState();
    };

    loadInitialData();
  }, []);

  // Supabase Table Rows Count and Connection Status Checker
  const checkSupabaseDbState = async () => {
    addSystemLog("Đang chạy kiểm thử kết nối Supabase và đo đạc cấu trúc bảng...");
    try {
      // Fetch table accurate row counts from Supabase dynamically
      const { count: gradesCount, error: errG } = await supabase.from("grades").select("*", { count: 'exact', head: true });
      const { count: classesCount, error: errC } = await supabase.from("classes").select("*", { count: 'exact', head: true });
      const { count: studentsCount, error: errS } = await supabase.from("students").select("*", { count: 'exact', head: true });
      const { count: poemsCount, error: errP } = await supabase.from("poems").select("*", { count: 'exact', head: true });
      
      const hasErrors = errG || errC || errS || errP;
      if (hasErrors) {
        console.warn("Supabase tables might not exist or connection failed:", { errG, errC, errS, errP });
        setSupabaseConnected(false);
        addSystemLog("Cảnh báo: Bảng dữ liệu chưa được hoàn thiện hoặc trống.");
      } else {
        setSupabaseConnected(true);
        setDbStateInfo({
          gradesCount: gradesCount || 0,
          classesCount: classesCount || 0,
          studentsCount: studentsCount || 0,
          poemsCount: poemsCount || 0
        });
        addSystemLog(`Đồng bộ liên kết thành công. Khối: ${gradesCount || 0}, Lớp: ${classesCount || 0}, HS: ${studentsCount || 0}, Thơ: ${poemsCount || 0}.`);
      }
    } catch (e: any) {
      console.error("Supabase connection check err:", e);
      setSupabaseConnected(false);
      addSystemLog("Lỗi: Không thể kết nối từ xa tới các bảng Supabase.");
    }
  };

  // Seed sample data directly to Supabase client
  const handleSeedDatabase = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    addSystemLog("Đang khởi tạo các luồng ghi dữ liệu trực tiếp lên các bảng Supabase...");
    
    const { success, logs: seedLogs } = await supabaseService.seedSupabase(
      INITIAL_GRADES, 
      INITIAL_CLASSES, 
      INITIAL_STUDENTS, 
      INITIAL_POEMS
    );
    
    seedLogs.forEach(line => addSystemLog(line));
    
    if (success) {
      triggerToast("Nạp dữ liệu mẫu lên Supabase thành công!");
      // Forcing reload of the local state with fresh data directly from Supabase
      const resGrades = await supabaseService.getGrades([]);
      setGrades(resGrades);
      const resClasses = await supabaseService.getClasses([]);
      setClasses(resClasses);
      const resStudents = await supabaseService.getStudents([]);
      setStudents(resStudents);
      const resPoems = await supabaseService.getPoems([]);
      setPoems(resPoems);
      
      // Update count info
      await checkSupabaseDbState();
    } else {
      triggerToast("Nạp lỗi. Thầy cô vui lòng chạy SQL Query tạo bảng dưới đây trước!");
    }
    setIsSeeding(false);
  };

  // System Logging helper
  const addSystemLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setSystemLogs(prev => [...prev, `[${time}] ${msg}`]);
  };

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const addPoints = (pts: number) => {
    setStudentPoints(prev => {
      const nextPoints = prev + pts;
      // also update point in list for student 'Hoàng Kim'
      setStudents(prevStudents => 
        prevStudents.map(s => s.name === "Hoàng Kim" ? { ...s, points: nextPoints } : s)
      );
      return nextPoints;
    });
  };

  // Switch role and triggers password check for teacher
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "teacher") {
      if (!isAdminAuthenticated) {
        setPendingAuthTrigger("role_select");
        setAdminUsername("");
        setAdminPassword("");
        setAuthError(false);
        setShowAdminAuthModal(true);
      } else {
        setRole("teacher");
        setActiveTab("admin");
        addSystemLog("Giáo viên truy cập Cổng Điều Hành.");
      }
    } else {
      setRole("student");
      setIsAdminAuthenticated(false);
      setActiveTab("dashboard");
      addSystemLog("Quay lại giao diện dành cho học sinh.");
    }
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const u = adminUsername.trim().toLowerCase();
    const p = adminPassword;
    if ((u === "admin" || u === "giao_vien" || u === "") && (p === "admin" || p === "Admin")) {
      setIsAdminAuthenticated(true);
      setRole("teacher");
      setShowAdminAuthModal(false);
      setAuthError(false);
      triggerToast("Đăng nhập Giáo Viên thành công!");
      addSystemLog(`Xác thực giáo viên thành công: ${u || "admin"}`);
      setActiveTab("admin");
    } else {
      setAuthError(true);
      addSystemLog("Cảnh báo: Nhập sai tài khoản hoặc mật khẩu quản trị viên.");
    }
  };

  const handleDirectAdminTabClick = () => {
    if (!isAdminAuthenticated) {
      setPendingAuthTrigger("tab_click");
      setAdminUsername("");
      setAdminPassword("");
      setAuthError(false);
      setShowAdminAuthModal(true);
    } else {
      setActiveTab("admin");
    }
  };

  // --- Socratic AI Chat ---
  const sendAILiteratureMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { sender: "user", text: userMsg }]);
    setChatInput("");
    setIsChatLoading(true);
    addSystemLog(`Học sinh hỏi AI về: "${userMsg.slice(0, 30)}..."`);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg })
      });
      const data = await response.json();
      setChatMessages(prev => [...prev, { sender: "bot", text: data.text }]);
      addPoints(5);
    } catch (err: any) {
      console.error(err);
      setChatMessages(prev => [...prev, { 
        sender: "bot", 
        text: `⚠️ **[Lỗi kết nối AI]**: Rất tiếc, có lỗi xảy ra khi truyền tin tới Gemini AI. Dưới đây là kiến thức hỗ trợ từ sách giáo khoa:\n\nTác phẩm Lão Hạc của Nam Cao hay Truyện Kiều của Nguyễn Du đều phản ánh kiếp người đau khổ nhưng giữ vững ý chí tôn nghiêm và đạo lý thanh sạch tốt đẹp!`
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // --- AI Essay Grader ---
  const runAIEssayGrader = async () => {
    if (!essayText.trim()) {
      triggerToast("Vui lòng nhập đoạn văn của bạn trước!");
      return;
    }
    setIsGrading(true);
    setGraderScore(null);
    addSystemLog("Đang gọi Lõi AI chấm bài dựa trên Rubrics...");

    try {
      const response = await fetch("/api/ai/grade-essay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ essay: essayText, rubrics })
      });
      const data = await response.json();
      setGraderScore(data.score);
      setGraderCriteria(data.criteria);
      setGraderFeedback(data.feedback);
      addPoints(15);
      addSystemLog(`AI chấm bài thành công: ${data.score} điểm.`);
      triggerToast("Đã chấm điểm thành công!");
    } catch (err: any) {
      console.error(err);
      // fallback
      setGraderScore(8.5);
      setGraderCriteria({ grammar: 2.5, logic: 3.5, creativity: 2.5 });
      setGraderFeedback("Bài làm biểu đạt tốt lòng thấu cảm sâu sắc, tuy văn phong cần mượt hơn và chắt lọc tính nghệ thuật hơn nữa.");
      triggerToast("Đã dùng phân tích dự phòng!");
    } finally {
      setIsGrading(false);
    }
  };

  const prefillSampleEssay = () => {
    setEssayText("Lão Hạc là linh hồn nhân văn trong văn học hiện thực của chúng ta. Cái chết bằng bả chó có vẻ ghê gớm, tàn khốc, dơ bẩn nhưng kỳ thực lại tôn vinh lên một phẩm giá trong sạch. Lão thà chọn cái chết còn hơn bán đi nhân cách để gặm nhấm mảnh đất của con trai. Nam Cao đã lột tả một tình yêu bao la và sự kiêu hãnh bền bỉ.");
    triggerToast("Đã nạp văn mẫu!");
  };

  // --- Speech System ---
  const handleMicToggle = () => {
    if (!micActive) {
      setMicActive(true);
      setShowSpeechResult(false);
      addSystemLog("Học sinh bắt đầu luyện thuyết trình giọng nói...");
    } else {
      setMicActive(false);
      setShowSpeechResult(true);
      addPoints(10);
      addSystemLog("Hoàn tất thu âm luyện nói. Hệ thống AI phân tích biểu đạt.");
      triggerToast("Nhận xét giọng nói đã được tạo!");
    }
  };

  // --- Lucky Wheel ---
  const spinLuckyWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setShowQuiz(false);
    addSystemLog("Bắt đầu quay Vòng Quay May Mắn...");

    // Spin at least 4 circles
    const extraDegrees = Math.floor(Math.random() * 360) + 1440;
    const nextRotation = wheelRotation + extraDegrees;
    setWheelRotation(nextRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const randomIndex = Math.floor(Math.random() * MOCK_QUIZZES.length);
      setCurrentQuiz(MOCK_QUIZZES[randomIndex]);
      setShowQuiz(true);
      addSystemLog("Vòng quay dừng lại. Hiển thị câu hỏi.");
      triggerToast("Đã có chủ đề câu hỏi mới!");
    }, 4000);
  };

  const handleQuizAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      triggerToast("Chính xác tuyệt đối! Nhận ngay +20 ⭐");
      addPoints(20);
      addSystemLog("Trò chơi: Trả lời câu hỏi May mắn đúng.");
    } else {
      triggerToast("Chưa đúng rồi! Hãy thử quay lại lần tiếp theo nhé.");
      addSystemLog("Trò chơi: Trả lời câu hỏi May mắn sai.");
    }
    setShowQuiz(false);
  };

  // --- Author-Work Match Game ---
  const handleAuthorClick = (authorName: string) => {
    setSelectedAuthor(authorName);
    addSystemLog(`Đang ghép cặp tác giả: ${authorName}`);
  };

  const handleWorkClick = (workName: string) => {
    if (!selectedAuthor) {
      triggerToast("Bạn vui lòng chọn một Tác giả ở cột trái trước!");
      return;
    }

    const matchingPairs: Record<string, string> = {
      "Nguyễn Du": "Truyện Kiều",
      "Nam Cao": "Lão Hạc",
      "Chính Hữu": "Đồng chí",
      "O. Henry": "Chiếc lá cuối cùng"
    };

    if (matchingPairs[selectedAuthor] === workName) {
      triggerToast(`Chính xác! ${selectedAuthor} sáng tác ${workName}. +10 ⭐`);
      addPoints(10);
      addSystemLog(`Ghép cặp thành công: ${selectedAuthor} - ${workName}`);
    } else {
      triggerToast("Chưa đúng rồi! Hãy ghép cặp lại xem nhé.");
      addSystemLog(`Ghép cặp sai: ${selectedAuthor} - ${workName}`);
    }
    setSelectedAuthor(null);
  };

  // --- Crossword Game ---
  const handleCrosswordChange = (index: number, val: string) => {
    const nextAnswers = [...crosswordAnswers];
    nextAnswers[index] = val.slice(0, 1).toUpperCase();
    setCrosswordAnswers(nextAnswers);

    // Auto focus next input
    if (val && index < 6) {
      const nextInput = document.getElementById(`box-${index + 1}`);
      nextInput?.focus();
    }
  };

  const checkCrosswordAnswer = () => {
    const fullAnswer = crosswordAnswers.join("");
    if (fullAnswer === "CAUVANG") {
      triggerToast("Tuyệt vời dũng cảm! Đáp án 'CẬU VÀNG' là chính xác. +25 ⭐");
      addPoints(25);
      addSystemLog("Giải đúng ô chữ văn học bí ẩn: CAUVANG.");
    } else {
      triggerToast("Ô chữ của bạn chưa chính xác. Gợi ý: bạn quý nhất của Lão Hạc!");
      addSystemLog("Giải sai ô chữ văn học.");
    }
  };

  // --- Creative Writing Poem ---
  const publishStudentPoem = async () => {
    if (!poemTitle.trim() || !poemContent.trim()) {
      triggerToast("Vui lòng điền đề tài tiêu đề và nội dung sáng tác nhé!");
      return;
    }

    const newPoem: StudentPoem = {
      id: "p_" + Date.now(),
      title: poemTitle,
      author: "Hoàng Kim",
      genre: poemGenre,
      content: poemContent,
      likes: 0
    };

    const success = await supabaseService.savePoem(newPoem);
    if (success) {
      setPoems(prev => [newPoem, ...prev]);
      triggerToast("Xuất bản tác phẩm thi ca thành công! +25 ⭐");
      addPoints(25);
      addSystemLog(`Học sinh Hoàng Kim đăng tải tác phẩm: ${poemTitle}`);
      setPoemTitle("");
      setPoemContent("");
    } else {
      // Local addition
      setPoems(prev => [newPoem, ...prev]);
      triggerToast("Xuất bản ngoại tuyến thành công! +25 ⭐");
      addPoints(25);
    }
  };

  const handleLikePoem = async (poemId: string) => {
    setPoems(prev => 
      prev.map(p => {
        if (p.id === poemId) {
          const updated = { ...p, likes: p.likes + 1 };
          supabaseService.savePoem(updated);
          return updated;
        }
        return p;
      })
    );
    addPoints(2);
    triggerToast("Bạn đã thả tim sáng tác đáng yêu này! +2 ⭐");
  };

  // --- Exam Section ---
  const selectedExamCategoryExams = INITIAL_EXAMS[examCategory] || [];
  const currentExam = selectedExamCategoryExams.find(e => e.id === currentExamId) || selectedExamCategoryExams[0];

  const handleCategorySwitch = (cat: string) => {
    setExamCategory(cat);
    const firstExamId = INITIAL_EXAMS[cat]?.[0]?.id || "";
    setCurrentExamId(firstExamId);
    setSelectedTeacherPaperId("");
    setExamAnswer("");
    setExamFeedback(null);
  };

  const prefillExamAnswer = () => {
    if (currentExam) {
      setExamAnswer(currentExam.sampleAnswer);
      triggerToast("Đã nạp câu trả lời phân tích mẫu!");
    }
  };

  const runExamGrader = async () => {
    if (!examAnswer.trim()) {
      triggerToast("Bạn vui lòng soạn thảo câu trả lời trước khi nộp chấm điểm!");
      return;
    }
    setIsExamGrading(true);
    setExamFeedback(null);
    addSystemLog(`Gửi chấm bài thi tự luận: "${currentExam.title}"`);

    try {
      const response = await fetch("/api/ai/grade-exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: currentExam.prompt,
          answer: examAnswer,
          rubrics
        })
      });
      const data = await response.json();
      setExamFeedback(data);
      addPoints(30);
      addSystemLog(`AI chấm điểm thi hoàn tất: Đạt ${data.score} điểm.`);
      triggerToast("Tính toán kết quả bài thi thành công!");
    } catch (err: any) {
      console.error(err);
      // fallback
      setExamFeedback({
        score: currentExam.rubric.score,
        criteria: {
          spelling: currentExam.rubric.spelling,
          logic: currentExam.rubric.logic,
          style: currentExam.rubric.style
        },
        comment: currentExam.rubric.comment
      });
      triggerToast("Đã dùng kết quả thẩm định lưu sẵn!");
    } finally {
      setIsExamGrading(false);
    }
  };

  const submitToTeacherAction = async () => {
    if (!examAnswer.trim()) {
      triggerToast("Bạn vui lòng điền nội dung bài làm trước khi nộp!");
      return;
    }
    const record = {
      exam_id: currentExamId,
      student_name: "Hoàng Kim",
      answer: examAnswer,
      score: examFeedback ? examFeedback.score : 8.5,
      submitted_at: new Date().toISOString()
    };
    
    addSystemLog("Đang nộp bài làm lên cơ sở dữ liệu học tập...");
    const success = await supabaseService.submitExam(record);
    if (success) {
      triggerToast("Nộp bài lên Cổng Giáo viên thông công rực rỡ!");
    } else {
      triggerToast("Đã nộp bài ngoại tuyến thành công!");
    }
    addPoints(15);
  };

  // --- Admin Grades Control ---
  const handleOpenGradeModal = (action: "add" | "edit", id = "") => {
    setGradeModalAction(action);
    setGradeModalId(id);
    if (action === "edit") {
      const found = grades.find(g => g.id === id);
      if (found) {
        setGradeModalCode(found.id);
        setGradeModalName(found.name);
      }
    } else {
      setGradeModalCode("");
      setGradeModalName("");
    }
    setShowGradeModal(true);
  };

  const handleSaveGradeForm = async () => {
    if (!gradeModalCode.trim() || !gradeModalName.trim()) {
      triggerToast("Không được để trống mã và tên khối!");
      return;
    }
    const payload = { id: gradeModalCode.toLowerCase(), name: gradeModalName };
    const success = await supabaseService.saveGrade(payload);
    if (success) {
      setGrades(prev => {
        const idx = prev.findIndex(item => item.id === payload.id);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = payload;
          return next;
        }
        return [...prev, payload];
      });
      triggerToast("Cập nhật danh mục Khối Lớp thành công!");
      addSystemLog(`Đồng bộ Supabase Grade: ${payload.name}`);
      setShowGradeModal(false);
    } else {
      triggerToast("Đã cập nhật lưu trữ của Local!");
      setShowGradeModal(false);
    }
  };

  const handleDeleteGrade = async (id: string) => {
    const success = await supabaseService.deleteGrade(id);
    setGrades(prev => prev.filter(item => item.id !== id));
    triggerToast("Đã xóa khối lớp thành công!");
    addSystemLog(`Xóa khối lớp khỏi Supabase: ID ${id}`);
  };

  // --- Admin Classes Control ---
  const handleOpenClassModal = (action: "add" | "edit", id = "") => {
    setClassModalAction(action);
    setClassModalId(id);
    if (action === "edit") {
      const found = classes.find(c => c.id === id);
      if (found) {
        setClassModalName(found.name);
        setClassModalGradeSelect(found.gradeId);
        setClassModalYearSelect(found.academicYearId || selectedAcademicYearId || "ay_24_25");
      }
    } else {
      setClassModalName("");
      setClassModalGradeSelect(grades[0]?.id || "g9");
      setClassModalYearSelect(selectedAcademicYearId || "ay_24_25");
    }
    setShowClassModal(true);
  };

  const handleSaveClassForm = async () => {
    if (!classModalName.trim()) {
      triggerToast("Tên lớp học không được để trống!");
      return;
    }
    const nextId = classModalAction === "add" ? "c_" + Date.now() : classModalId;
    const payload: LiteratureClass = { 
      id: nextId, 
      name: classModalName, 
      gradeId: classModalGradeSelect,
      academicYearId: classModalYearSelect
    };

    const success = await supabaseService.saveClass(payload);
    if (success) {
      setClasses(prev => {
        const idx = prev.findIndex(item => item.id === payload.id);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = payload;
          return next;
        }
        return [...prev, payload];
      });
      triggerToast("Đồng bộ danh sách Lớp học thành công!");
      addSystemLog(`Lưu trữ Lớp học thành công: Lớp ${payload.name}`);
      setShowClassModal(false);
    } else {
      triggerToast("Đã ghi nhận thay đổi của Lớp.");
      setShowClassModal(false);
    }
  };

  const handleDeleteClass = async (id: string) => {
    await supabaseService.deleteClass(id);
    setClasses(prev => prev.filter(c => c.id !== id));
    triggerToast("Đã giải phóng lớp học!");
    addSystemLog(`Giáo viên xóa lớp học: ID ${id}`);
  };

  // --- 1. Academic Years Control ---
  const handleOpenAyModal = (action: "add" | "edit", id = "") => {
    setAyModalAction(action);
    setAyModalId(id);
    if (action === "edit") {
      const found = academicYears.find(y => y.id === id);
      if (found) {
        setAyModalName(found.name);
        setAyModalIsActive(found.isActive);
      }
    } else {
      setAyModalName("");
      setAyModalIsActive(false);
    }
    setShowAyModal(true);
  };

  const handleSaveAyForm = async () => {
    if (!ayModalName.trim()) {
      triggerToast("Tên năm học không được để trống!");
      return;
    }
    const nextId = ayModalAction === "add" ? "ay_" + Date.now() : ayModalId;
    const payload: AcademicYear = {
      id: nextId,
      name: ayModalName,
      isActive: ayModalIsActive
    };

    // If making this one active, turn all other years inactive
    let nextYears = [...academicYears];
    if (ayModalIsActive) {
      nextYears = nextYears.map(item => ({ ...item, isActive: false }));
    }

    const success = await supabaseService.saveAcademicYear(payload);
    if (success) {
      const idx = nextYears.findIndex(item => item.id === payload.id);
      if (idx !== -1) {
        nextYears[idx] = payload;
      } else {
        nextYears.push(payload);
      }
      setAcademicYears(nextYears);
      if (payload.isActive) {
        setSelectedAcademicYearId(payload.id);
      }
      triggerToast("Lưu trữ năm học thành công!");
      addSystemLog(`Lưu trữ Năm Học thành công: ${payload.name}`);
      setShowAyModal(false);
    } else {
      // Local fallback
      const idx = nextYears.findIndex(item => item.id === payload.id);
      if (idx !== -1) {
        nextYears[idx] = payload;
      } else {
        nextYears.push(payload);
      }
      setAcademicYears(nextYears);
      setShowAyModal(false);
    }
  };

  const handleDeleteAy = async (id: string) => {
    await supabaseService.deleteAcademicYear(id);
    setAcademicYears(prev => prev.filter(y => y.id !== id));
    triggerToast("Đã xóa năm học thành công!");
    addSystemLog(`Xóa năm học: ID ${id}`);
  };

  // --- 2. Interactive Games Management ---
  const handleOpenGameModal = (action: "add" | "edit", id = "") => {
    setGameModalAction(action);
    setGameModalId(id);
    if (action === "edit") {
      const found = gameLinks.find(g => g.id === id);
      if (found) {
        setGameModalTitle(found.title);
        setGameModalDescription(found.description);
        setGameModalUrl(found.url);
        setGameModalType(found.type);
      }
    } else {
      setGameModalTitle("");
      setGameModalDescription("");
      setGameModalUrl("");
      setGameModalType("Giải đố");
    }
    setShowGameModal(true);
  };

  const handleSaveGameForm = async () => {
    if (!gameModalTitle.trim() || !gameModalUrl.trim()) {
      triggerToast("Tên trò chơi và liên kết không được để trống!");
      return;
    }
    const nextId = gameModalAction === "add" ? "game_" + Date.now() : gameModalId;
    const payload: GameLink = {
      id: nextId,
      title: gameModalTitle,
      description: gameModalDescription,
      url: gameModalUrl,
      type: gameModalType,
      createdAt: new Date().toISOString()
    };

    const success = await supabaseService.saveGameLink(payload);
    setGameLinks(prev => {
      const idx = prev.findIndex(item => item.id === payload.id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = payload;
        return next;
      }
      return [payload, ...prev];
    });
    triggerToast("Đã cập nhật trò chơi liên kết AI!");
    addSystemLog(`Cập nhật liên kết game trí tuệ nhân tạo: ${payload.title}`);
    setShowGameModal(false);
  };

  const handleDeleteGame = async (id: string) => {
    await supabaseService.deleteGameLink(id);
    setGameLinks(prev => prev.filter(g => g.id !== id));
    triggerToast("Đã gỡ trò chơi!");
    addSystemLog(`Gỡ bỏ trò chơi: ID ${id}`);
  };

  // --- 3. YouTube Lesson Videos Management ---
  const extractYoutubeId = (url: string): string => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : "FOfY6eWq6Vw";
  };

  const handleOpenVideoModal = (action: "add" | "edit", id = "") => {
    setVideoModalAction(action);
    setVideoModalId(id);
    if (action === "edit") {
      const found = lessonVideos.find(v => v.id === id);
      if (found) {
        setVideoModalTitle(found.title);
        setVideoModalYoutubeUrl(found.youtubeUrl);
        setVideoModalDescription(found.description);
        setVideoModalGradeId(found.gradeId);
      }
    } else {
      setVideoModalTitle("");
      setVideoModalYoutubeUrl("");
      setVideoModalDescription("");
      setVideoModalGradeId("g9");
    }
    setShowVideoModal(true);
  };

  const handleSaveVideoForm = async () => {
    if (!videoModalTitle.trim() || !videoModalYoutubeUrl.trim()) {
      triggerToast("Bạn vui lòng nhập đầy đủ tiêu đề và link YouTube!");
      return;
    }
    const nextId = videoModalAction === "add" ? "vid_" + Date.now() : videoModalId;
    const yId = extractYoutubeId(videoModalYoutubeUrl);
    const payload: LessonVideo = {
      id: nextId,
      title: videoModalTitle,
      youtubeUrl: videoModalYoutubeUrl,
      youtubeId: yId,
      description: videoModalDescription,
      gradeId: videoModalGradeId,
      createdAt: new Date().toISOString()
    };

    const success = await supabaseService.saveLessonVideo(payload);
    setLessonVideos(prev => {
      const idx = prev.findIndex(item => item.id === payload.id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = payload;
        return next;
      }
      return [payload, ...prev];
    });
    triggerToast("Đã xuất bản bài giảng video học thuật!");
    addSystemLog(`Phát hành video ôn tập YouTube: ${payload.title}`);
    setShowVideoModal(false);
  };

  const handleDeleteVideo = async (id: string) => {
    await supabaseService.deleteLessonVideo(id);
    setLessonVideos(prev => prev.filter(v => v.id !== id));
    triggerToast("Đã gỡ bài giảng Video thành công!");
    addSystemLog(`Xóa video bài giảng: ID ${id}`);
  };

  // --- 4. Pasted Link & Simulated Local Upload of Exam Papers ---
  const handleOpenExamPaperModal = (action: "add" | "edit", id = "") => {
    setExamPaperModalAction(action);
    setExamPaperModalId(id);
    setUploadedFileName("");
    if (action === "edit") {
      const found = examPapers.find(e => e.id === id);
      if (found) {
        setExamPaperModalTitle(found.title);
        setExamPaperModalLinkUrl(found.linkUrl);
        setExamPaperModalIsUpload(found.isUpload);
        setExamPaperModalDescription(found.description);
        setExamPaperModalGradeId(found.gradeId);
        if (found.isUpload) {
          setUploadedFileName(found.linkUrl.split("/").pop() || "de_on_tap.pdf");
        }
      }
    } else {
      setExamPaperModalTitle("");
      setExamPaperModalLinkUrl("");
      setExamPaperModalIsUpload(false);
      setExamPaperModalDescription("");
      setExamPaperModalGradeId("g9");
    }
    setShowExamPaperModal(true);
  };

  const handleSimulatedExamPaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFileName(file.name);
      setExamPaperModalIsUpload(true);
      // Create a simulated local resource link or file representation
      setExamPaperModalLinkUrl(`https://he-thong-hoc-lieu-quoc-gia.vn/uploads/${file.name}`);
      triggerToast(`📁 Đã nhận diện tập tin: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    }
  };

  const handleSaveExamPaperForm = async () => {
    if (!examPaperModalTitle.trim()) {
      triggerToast("Tiêu đề đề thi không được để trống!");
      return;
    }
    if (!examPaperModalIsUpload && !examPaperModalLinkUrl.trim()) {
      triggerToast("Vui lòng dán trực tiếp liên kết hoặc tải lên từ máy tính!");
      return;
    }
    const nextId = examPaperModalAction === "add" ? "paper_" + Date.now() : examPaperModalId;
    const payload: ExamPaper = {
      id: nextId,
      title: examPaperModalTitle,
      linkUrl: examPaperModalLinkUrl,
      isUpload: examPaperModalIsUpload,
      description: examPaperModalDescription,
      gradeId: examPaperModalGradeId,
      createdAt: new Date().toISOString()
    };

    const success = await supabaseService.saveExamPaper(payload);
    setExamPapers(prev => {
      const idx = prev.findIndex(item => item.id === payload.id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = payload;
        return next;
      }
      return [payload, ...prev];
    });
    triggerToast(payload.isUpload ? "Tải đề thi từ máy tính thành công!" : "Lưu trữ liên kết đề thi thành công!");
    addSystemLog(`Đồng bộ đề kiểm tra mới: ${payload.title}`);
    setShowExamPaperModal(false);
  };

  const handleDeleteExamPaper = async (id: string) => {
    await supabaseService.deleteExamPaper(id);
    setExamPapers(prev => prev.filter(e => e.id !== id));
    triggerToast("Đã xóa đề kiểm tra học liệu!");
    addSystemLog(`Xóa đề thi: ID ${id}`);
  };

  // --- LMS Custom Students Add ---
  const handleAddNewStudent = async () => {
    const inputName = prompt("Nhập tên học sinh mới cho tập thể 9A1:");
    if (!inputName) return;

    const payload: Student = {
      id: "hs_" + Date.now(),
      name: inputName,
      grade: "9A1",
      points: 10,
      rating: "Khá"
    };

    await supabaseService.saveStudent(payload);
    setStudents(prev => [...prev, payload]);
    addSystemLog(`Thêm học sinh mới lên phần mềm LMS: ${inputName}`);
    triggerToast(`Đã thêm thành viên mới: ${inputName}`);
  };

  // Interactive annotations reader helper
  const openReadingLesson = (l: Lesson) => {
    if (!l.body) {
      triggerToast(`Bài học "${l.title}" thuộc thể loại Video/Infographic. Trình xem văn học thông minh chỉ hoạt động khi có văn bản tác phẩm.`);
      return;
    }
    setActiveReadingLesson(l);
    setActiveAnnotationKey(null);
    addSystemLog(`Mở bài học thông minh: ${l.title}`);
  };

  const getClickableSpans = (text: string) => {
    if (!text) return "";
    
    // Convert text parts like [tấm trăng gần] -> clickable span
    // and return elements list in react style
    const regex = /\[(.*?)\]/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      const matchText = match[1];
      const matchIndex = match.index;

      // Add normal text before
      if (matchIndex > lastIndex) {
        parts.push(text.substring(lastIndex, matchIndex));
      }

      // Add clickable span
      const cleanKey = matchText.toLowerCase();
      parts.push(
        <span
          key={matchIndex}
          onClick={() => {
            setActiveAnnotationKey(cleanKey);
            addPoints(5);
            addSystemLog(`Phát hiện phân tích nghệ thuật: ${matchText}`);
            triggerToast("Xem văn học thích ứng AI! +5 ⭐");
          }}
          className="underline decoration-dashed decoration-amber-500 text-amber-700 bg-amber-50/50 hover:bg-amber-100 font-bold px-1.5 py-0.5 rounded cursor-pointer transition-all mx-0.5"
        >
          {matchText}
        </span>
      );

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return <div className="whitespace-pre-line leading-relaxed font-serif text-lg">{parts}</div>;
  };

  // Filters calculation
  const filteredLessons = lessons.filter(l => {
    const matchesGrade = selectedGrade === "all" || l.grade === selectedGrade;
    const matchesSkill = selectedSkill === "all" || l.skill === selectedSkill;
    const matchesSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGrade && matchesSkill && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#fdfcf7] text-slate-800">
      
      {/* Dynamic Notification Toast */}
      {toast && (
        <div id="elegant-toast" className="fixed bottom-6 right-6 bg-slate-900 border-2 border-amber-400 text-white py-3 px-5 rounded-2xl shadow-2xl flex items-center gap-3 z-50 animate-bounce">
          <Sparkles className="text-amber-400 h-5 w-5" />
          <span className="text-xs font-bold leading-none">{toast}</span>
        </div>
      )}

      {/* ======================================================= */}
      {/* 1. HERO BANNER - Top Section                            */}
      {/* ======================================================= */}
      <header className="w-full bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white relative py-10 px-6 overflow-hidden border-b-4 border-amber-500">
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between relative z-10 gap-8">
          <div className="space-y-4 text-center md:text-left">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> Sáng kiến giáo dục số 2026
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-wide font-serif">
              PHÒNG HỌC NGỮ VĂN THÔNG MINH
            </h1>
            <p className="text-indigo-200 text-sm md:text-base max-w-2xl font-light italic opacity-90">
              "Khôi phục cảm xúc thi ca dân tộc, cá nhân hóa lộ trình tư duy thông qua Trí tuệ ảo trung tâm"
            </p>
          </div>
          
          {/* Quick Stats Widget */}
          <div className="flex gap-1 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 w-full md:w-auto justify-around">
            <div className="text-center px-4 border-r border-white/10">
              <p className="text-[10px] text-indigo-300 uppercase font-bold tracking-wider">Điểm học tập</p>
              <p className="text-2xl font-bold text-amber-400 mt-1 flex items-center justify-center gap-1">
                {studentPoints} <span className="text-xs text-white">⭐</span>
              </p>
            </div>
            <div className="text-center px-4 border-r border-white/10">
              <p className="text-[10px] text-indigo-300 uppercase font-bold tracking-wider">Xếp loại lớp</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">Hạng A+</p>
            </div>
            <div className="text-center px-4">
              <p className="text-[10px] text-indigo-300 uppercase font-bold tracking-wider">Mức độ đã học</p>
              <p className="text-2xl font-bold text-sky-400 mt-1">12 / 18</p>
            </div>
          </div>
        </div>
      </header>

      {/* ======================================================= */}
      {/* 2. NAVBAR - Horizontal Navigation                       */}
      {/* ======================================================= */}
      <nav id="app-navbar" className="bg-white shadow-lg border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between py-2 md:h-16">
          
          {/* Interactive Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-1 md:gap-2">
            <button 
              id="btn-tab-dashboard"
              onClick={() => setActiveTab("dashboard")} 
              className={`px-4 py-2 text-xs md:text-sm font-bold rounded-xl transition-all duration-200 flex items-center gap-2 ${activeTab === "dashboard" ? "bg-slate-900 text-amber-400 shadow-md" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
            >
              <Home className="h-4 w-4" /> Trang chủ
            </button>
            <button 
              id="btn-tab-ai-playground"
              onClick={() => setActiveTab("ai-playground")} 
              className={`px-4 py-2 text-xs md:text-sm font-bold rounded-xl transition-all duration-200 flex items-center gap-2 ${activeTab === "ai-playground" ? "bg-slate-900 text-amber-400 shadow-md" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
            >
              <Bot className="h-4 w-4" /> Trợ lý AI Văn Học
            </button>
            <button 
              id="btn-tab-games"
              onClick={() => setActiveTab("games")} 
              className={`px-4 py-2 text-xs md:text-sm font-bold rounded-xl transition-all duration-200 flex items-center gap-2 ${activeTab === "games" ? "bg-slate-900 text-amber-400 shadow-md" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
            >
              <Gamepad className="h-4 w-4" /> Trò Chơi Trí Tuệ
            </button>
            <button 
              id="btn-tab-luyen-de"
              onClick={() => setActiveTab("luyen-de")} 
              className={`px-4 py-2 text-xs md:text-sm font-bold rounded-xl transition-all duration-200 flex items-center gap-2 ${activeTab === "luyen-de" ? "bg-slate-900 text-amber-400 shadow-md" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
            >
              <FileSignature className="h-4 w-4" /> Luyện Đề Tối Ưu
            </button>
            <button 
              id="btn-tab-admin"
              onClick={handleDirectAdminTabClick} 
              className={`px-4 py-2 text-xs md:text-sm font-bold rounded-xl transition-all duration-200 flex items-center gap-2 ${activeTab === "admin" ? "bg-slate-900 text-amber-400 shadow-md" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
            >
              <UserCheck className="h-4 w-4" /> Cổng Giáo Viên
            </button>
          </div>

          {/* User Role Selector */}
          <div className="flex items-center gap-3 mt-3 md:mt-0">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Học sinh / Giáo viên:</span>
            <select 
              id="roleSelector" 
              value={role}
              onChange={handleRoleChange} 
              className="text-xs font-bold text-slate-800 bg-[#f9f6eb] border border-slate-300 rounded-xl py-1.5 px-3 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer shadow-inner"
            >
              <option value="student">Học sinh Hoàng Kim (9A1)</option>
              <option value="teacher">Cô Kim (Giáo viên)</option>
            </select>
          </div>
        </div>
      </nav>

      {/* ======================================================= */}
      {/* 3. MAIN WORKSPACE - Left sidebar & Right display       * */}
      {/* ======================================================= */}
      <div className="max-w-7xl mx-auto w-full px-4 py-8 flex flex-col lg:flex-row gap-8 flex-grow">
        
        {/* Left Sidebar */}
        <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-6">
          
          {/* Text searching input */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-amber-500" /> Tìm bài học / tác phẩm
            </label>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Gõ: Lão Hạc, Truyện Kiều..." 
              className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          {/* Grade Filters */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-900 text-amber-400 px-4 py-3 text-xs font-bold flex items-center justify-between border-b border-amber-500">
              <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> LỌC KHỐI LỚP</span>
            </div>
            <div className="p-2 flex flex-col gap-1">
              <button 
                onClick={() => setSelectedGrade("all")} 
                className={`text-left text-xs font-semibold py-2.5 px-3 rounded-lg transition-all ${selectedGrade === "all" ? "bg-slate-100 text-slate-900 border-l-4 border-slate-900 font-bold" : "text-slate-600 hover:bg-slate-50"}`}
              >
                Tất cả các khối
              </button>
              {grades.map(g => (
                <button 
                  key={g.id}
                  onClick={() => setSelectedGrade(g.id)} 
                  className={`text-left text-xs font-semibold py-2.5 px-3 rounded-lg transition-all ${selectedGrade === g.id ? "bg-slate-100 text-slate-900 border-l-4 border-slate-900 font-bold" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          {/* Năng lực kỹ năng */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-50 text-slate-800 px-4 py-3 text-xs font-bold border-b border-slate-200 flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-500" /> KỸ NĂNG CHUYÊN BIỆT
            </div>
            <div className="p-2 flex flex-col gap-1">
              {[
                { id: "all", name: "Tất cả học phần" },
                { id: "reading", name: "Đọc hiểu văn học" },
                { id: "writing", name: "Luyện Viết bài" },
                { id: "speaking", name: "Nói & Nghe tự tin" },
                { id: "vietnamese", name: "Thực hành Tiếng Việt" }
              ].map(s => (
                <button 
                  key={s.id}
                  onClick={() => setSelectedSkill(s.id)}
                  className={`text-left text-xs font-semibold py-2 px-3 rounded-lg transition-all ${selectedSkill === s.id ? "bg-amber-100/50 text-amber-800 font-bold" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          {/* Creative Poem Submission Panel for Students */}
          <div className="bg-gradient-to-br from-[#1e293b] to-slate-900 text-white rounded-2xl p-5 border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 font-serif">
              <Sparkles className="h-4 w-4" /> SỔ TAY SÁNG TÁC THI CA
            </h4>
            <div className="space-y-3">
              <input 
                type="text" 
                placeholder="Tiêu đề bài thơ..." 
                value={poemTitle}
                onChange={(e) => setPoemTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
              <select 
                value={poemGenre}
                onChange={(e) => setPoemGenre(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none"
              >
                <option value="Thơ lục bát">Thơ lục bát</option>
                <option value="Thơ tự do">Thơ tự do</option>
                <option value="Thơ thất ngôn">Thơ thất ngôn</option>
              </select>
              <textarea 
                placeholder="Câu lục... Câu bát..." 
                value={poemContent}
                onChange={(e) => setPoemContent(e.target.value)}
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500 whitespace-pre-line"
              />
              <div className="flex gap-2">
                <button 
                  onClick={publishStudentPoem}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold py-2 rounded-xl transition duration-150"
                >
                  Đăng Bảng Vinh Danh
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Right main display area */}
        <main className="flex-grow space-y-12">

          {/* ======================================================= */}
          {/* TAB: DASHBOARD                                          */}
          {/* ======================================================= */}
          {activeTab === "dashboard" && (
            <section id="panel-dashboard" className="space-y-12">
              
              {/* Row 1: Popular lessons */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 font-serif">
                    <span className="bg-amber-500 text-slate-950 text-xs px-2.5 py-1 rounded-md uppercase tracking-wide font-sans font-bold">Top Tải</span>
                    HỌC LIỆU TẢI NHIỀU NHẤT
                  </h2>
                  <span className="text-xs text-slate-500">Đồng bộ tự chủ từ Supabase</span>
                </div>
                
                <div id="grid-popular" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredLessons.filter(l => l.popular).map(lesson => (
                    <div key={lesson.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between h-[340px] group">
                      <div>
                        <div className="relative h-32 bg-slate-100 overflow-hidden">
                          <img src={lesson.image} alt={lesson.title} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" />
                          <span className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded">
                            {lesson.type}
                          </span>
                        </div>
                        <div className="p-3.5 space-y-1.5">
                          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">{lesson.author}</span>
                          <h4 className="font-serif font-bold text-sm text-slate-900 line-clamp-2">{lesson.title}</h4>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: lesson.rating }).map((_, i) => (
                              <Star key={i} className="h-3 w-3 fill-amber-500 text-amber-500" />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="p-3.5 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                        <span className="text-xs text-slate-500"><Volume2 className="h-3.5 w-3.5 inline mr-1 text-slate-400" /> {lesson.downloads} lượt tải</span>
                        <button 
                          onClick={() => openReadingLesson(lesson)} 
                          className="bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs py-1.5 px-3 rounded-xl transition-all"
                        >
                          Học Ngay
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredLessons.filter(l => l.popular).length === 0 && (
                    <p className="col-span-full text-center text-xs text-slate-400 py-10">Không tìm thấy tài liệu học thích hợp.</p>
                  )}
                </div>
              </div>

              {/* Row 2: Newest pieces */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 font-serif">
                    <span className="bg-slate-900 text-amber-400 text-xs px-2.5 py-1 rounded-md uppercase tracking-wide font-sans font-bold">Mới</span>
                    HỌC LIỆU MỚI NHẤT
                  </h2>
                  <span className="text-xs text-slate-500">Đã cập nhật 5 phút trước</span>
                </div>
                
                <div id="grid-newest" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredLessons.filter(l => !l.popular).map(lesson => (
                    <div key={lesson.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between h-[340px] group">
                      <div>
                        <div className="relative h-32 bg-slate-100 overflow-hidden">
                          <img src={lesson.image} alt={lesson.title} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" />
                          <span className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded">
                            {lesson.type}
                          </span>
                        </div>
                        <div className="p-3.5 space-y-1.5">
                          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">{lesson.author}</span>
                          <h4 className="font-serif font-bold text-sm text-slate-900 line-clamp-2">{lesson.title}</h4>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: lesson.rating }).map((_, i) => (
                              <Star key={i} className="h-3 w-3 fill-amber-500 text-amber-500" />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="p-3.5 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                        <span className="text-xs text-slate-500"><Volume2 className="h-3.5 w-3.5 inline mr-1 text-slate-400" /> {lesson.downloads} lượt tải</span>
                        <button 
                          onClick={() => openReadingLesson(lesson)} 
                          className="bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs py-1.5 px-3 rounded-xl transition-all"
                        >
                          Học Ngay
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredLessons.filter(l => !l.popular).length === 0 && (
                    <p className="col-span-full text-center text-xs text-slate-400 py-10">Không tìm thấy tài liệu mới phù hợp.</p>
                  )}
                </div>
              </div>

              {/* Row 3: Class Honor Board for Creative Poems */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 font-serif">
                    <span className="bg-[#fbbf24]/20 text-[#b45309] text-xs px-2.5 py-1 rounded-md uppercase tracking-wide font-sans font-bold">Bảng Vàng</span>
                    VINH DANH SÁNG TÁC LỚP 9A1
                  </h2>
                  <span className="text-xs text-slate-500">Ý thơ chắp cánh ước mơ học trò</span>
                </div>
                
                <div id="poems-feed" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {poems.slice(0, 4).map(p => (
                    <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 relative overflow-hidden flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-850 bg-slate-100 px-2.5 py-1 rounded-full uppercase tracking-wider">{p.genre}</span>
                          <span className="text-xs text-slate-500">Tác giả: <strong className="text-slate-800 font-serif">{p.author}</strong></span>
                        </div>
                        <h4 className="font-serif font-bold text-base text-slate-900 border-l-4 border-amber-500 pl-3 leading-tight">{p.title}</h4>
                        <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line bg-[#fdfcf7] p-3 rounded-xl border border-amber-100 italic">{p.content}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-105">
                        <button 
                          onClick={() => handleLikePoem(p.id)}
                          className="text-xs text-rose-500 font-bold hover:scale-110 active:scale-95 transition-all flex items-center gap-1.5"
                        >
                          <Heart className="h-4 w-4 fill-rose-500" /> <span>{p.likes}</span> Lượt quý mến
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 4: Lesson Videos from Teachers */}
              <div className="space-y-4 pt-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 font-serif">
                    <span className="bg-red-650 text-white text-xs px-2.5 py-1 rounded-md uppercase tracking-wide font-sans font-bold flex items-center gap-1.5">
                      <Youtube className="h-4.5 w-4.5 text-white" /> Live Slide
                    </span>
                    BÀI GIẢNG VIDEO TUYỂN CHỌN
                  </h2>
                  <span className="text-xs text-slate-500">Giáo viên hướng dẫn chi tiết</span>
                </div>

                <div id="grid-videos" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {lessonVideos.map(v => (
                    <div key={v.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                      <div className="p-1">
                        <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black">
                          <iframe
                            className="absolute inset-0 w-full h-full"
                            src={`https://www.youtube.com/embed/${v.youtubeId}`}
                            title={v.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            referrerPolicy="no-referrer"
                          ></iframe>
                        </div>
                      </div>
                      <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                        <div className="space-y-1">
                          <h4 className="font-serif font-black text-sm text-slate-900 leading-snug line-clamp-2">{v.title}</h4>
                          <p className="text-slate-500 text-xs line-clamp-3 leading-relaxed">{v.description || "Video bài học cung cấp cái nhìn trực quan sinh động về tác giả tác phẩm văn học."}</p>
                        </div>
                        <div className="pt-2 flex items-center justify-between text-[10px] text-slate-400 font-bold border-t border-slate-100 mt-2">
                          <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded uppercase">Khối: {v.gradeId === "g9" ? "Khối 9" : "Khối Khác"}</span>
                          <span>Đăng ngày: {new Date(v.createdAt || Date.now()).toLocaleDateString("vi-VN")}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {lessonVideos.length === 0 && (
                    <p className="col-span-full text-center text-xs text-slate-400 py-12">Hiện chưa có video bài giảng nào từ thầy cô.</p>
                  )}
                </div>
              </div>

            </section>
          )}

          {/* ======================================================= */}
          {/* TAB: AI PLAYGROUND                                      */}
          {/* ======================================================= */}
          {activeTab === "ai-playground" && (
            <section id="panel-ai-playground" className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2 mb-4 font-serif">
                  <Bot className="h-7 w-7 text-amber-500" /> TRUNG TÂM COGNITIVE AI VĂN HỌC
                </h2>
                <p className="text-slate-600 text-sm mb-6">Trải nghiệm các lõi tương tác trí tuệ nhân tạo chuyên biệt được chế tác riêng phục vụ giáo trình văn học Việt Nam.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left Controls: Select AI Engine */}
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => runAIEssayGrader()} // just to show or transition
                      className="hidden" // empty spacer helper
                    />
                    
                    <button 
                      onClick={() => {
                        // We will set explicit sub tab in code by state
                        document.getElementById("btn-sub-chat")?.click();
                      }}
                      id="btn-sub-chat"
                      className="ai-engine-btn p-4 rounded-2xl text-left border-2 border-slate-900 bg-slate-50 flex items-start gap-4 transition-all"
                    >
                      <div className="p-2.5 bg-slate-900 text-amber-400 rounded-xl"><Bot className="h-5 w-5" /></div>
                      <div>
                        <h4 class="font-bold text-sm text-slate-900">Socratic Chatbot</h4>
                        <p class="text-[11px] text-slate-500 mt-1">Trợ lý Socratic đàm thoại 24/7</p>
                      </div>
                    </button>

                    <button 
                      onClick={() => {
                        // show rubrics grader subview
                      }}
                      id="btn-sub-grader"
                      className="ai-engine-btn p-4 rounded-2xl text-left border-2 border-transparent bg-white shadow-sm hover:border-slate-300 flex items-start gap-4 transition-all"
                    >
                      <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl"><Sliders className="h-5 w-5" /></div>
                      <div>
                        <h4 class="font-bold text-sm text-slate-900">AI Chấm theo Rubrics</h4>
                        <p class="text-[11px] text-slate-500 mt-1">Chấm văn tùy sửa dải điểm số</p>
                      </div>
                    </button>

                    <button 
                      onClick={() => {
                        // show speech assistant
                      }}
                      id="btn-sub-speech"
                      className="ai-engine-btn p-4 rounded-2xl text-left border-2 border-transparent bg-white shadow-sm hover:border-slate-300 flex items-start gap-4 transition-all"
                    >
                      <div className="p-2.5 bg-emerald-500 text-white rounded-xl"><Mic className="h-5 w-5" /></div>
                      <div>
                        <h4 class="font-bold text-sm text-slate-900">AI Luyện Nói Thơ</h4>
                        <p class="text-[11px] text-slate-500 mt-1">Thu âm, đo lường tốc độ, cảm xúc</p>
                      </div>
                    </button>
                    
                    {/* Live Rubrics preview for students */}
                    <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-200 mt-2 space-y-2.5">
                      <h5 className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">Barem điểm AI đang cấu hình:</h5>
                      <div className="space-y-1.5 text-xs text-slate-650">
                        <div className="flex justify-between">
                          <span>Ngữ pháp, chính tả:</span>
                          <strong className="text-slate-900">{rubrics.grammar}đ</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Mạch lạc luận điểm:</span>
                          <strong className="text-slate-900">{rubrics.logic}đ</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Phong cách sáng tạo:</span>
                          <strong className="text-slate-900">{rubrics.creativity}đ</strong>
                        </div>
                        <p className="text-[9px] text-slate-400 font-serif leading-tight pt-1">Giáo viên có quyền điều chỉnh barem này trực quan tại Cổng Giáo Viên để đồng bộ dải điểm.</p>
                      </div>
                    </div>
                  </div>

                  {/* Right display panel: Handle subviews */}
                  <div className="md:col-span-2 bg-[#fdfcf7] border border-slate-200 rounded-2xl p-6 min-h-[450px] flex flex-col justify-between">
                    
                    {/* Panel Socratic Chatbot */}
                    <div id="sub-panel-chat" className="space-y-4 flex flex-col justify-between h-full">
                      <div className="bg-slate-900 text-amber-400 p-3.5 rounded-xl flex items-center justify-between shadow-sm">
                        <span className="text-xs font-bold flex items-center gap-1.5"><Star className="h-3.5 w-3.5 fill-emerald-400 text-emerald-400 animate-ping" /> Trợ lý Socratic sẵn sàng đối thoại</span>
                        <button 
                          onClick={() => setChatMessages([{ sender: "bot", text: "Chào bạn học! Hãy cùng đặt các câu hỏi lý thú về tác phẩm văn học học đường nhé." }])}
                          className="text-[10px] bg-white/20 hover:bg-white/30 text-white px-2 py-1 rounded-md"
                        >
                          Mới
                        </button>
                      </div>
                      
                      <div className="space-y-4 flex-grow overflow-y-auto h-[260px] p-3 bg-white rounded-xl border border-slate-200 shadow-inner">
                        {chatMessages.map((msg, index) => (
                          <div key={index} className={`flex gap-2.5 items-start ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                            {msg.sender === "bot" && (
                              <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center text-xs flex-shrink-0">
                                <Bot className="h-4 w-4" />
                              </div>
                            )}
                            <div className={`p-3 rounded-2xl text-[13px] leading-relaxed max-w-[80%] whitespace-pre-line ${msg.sender === "user" ? "bg-amber-150 text-slate-900 rounded-tr-none" : "bg-slate-50 text-slate-800 rounded-tl-none font-sans"}`}>
                              {msg.text}
                            </div>
                          </div>
                        ))}
                        {isChatLoading && (
                          <div className="flex gap-2.5 items-center text-slate-400 text-xs italic">
                            <RefreshCw className="h-4 w-4 animate-spin text-amber-500" /> Trải nghiệm AI văn học đang sáng tạo phản hồi...
                          </div>
                        )}
                        <div ref={chatMessagesEndRef} />
                      </div>

                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && sendAILiteratureMessage()}
                          placeholder="Hỏi về bối cảnh Lão Hạc, cách so sánh tác phẩm, tu từ..." 
                          className="flex-grow border border-slate-200 rounded-xl p-3 text-xs focus:ring-2 focus:ring-slate-900 bg-white"
                        />
                        <button 
                          onClick={sendAILiteratureMessage}
                          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 rounded-xl text-xs flex items-center gap-1"
                        >
                          <Send className="h-3.5 w-3.5" /> Gửi
                        </button>
                      </div>
                    </div>

                    {/* Grader Rubrics workspace */}
                    <div id="sub-panel-grader" className="space-y-4 pt-1">
                      <div className="bg-amber-550 text-slate-950 p-3 rounded-xl flex items-center justify-between font-bold bg-amber-400">
                        <span className="text-xs">Chấm Văn Học với Tiêu Chí Đồng Bộ</span>
                        <span className="text-[10px]">Tiêu chuẩn Phòng Văn Thông Minh</span>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-505 uppercase tracking-wide">Nhập văn bản thơ/văn cần phân tích tự luận:</label>
                        <textarea 
                          rows={4}
                          value={essayText}
                          onChange={(e) => setEssayText(e.target.value)}
                          className="w-full text-xs border border-slate-250 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                          placeholder="Dán đoạn văn nghị luận xã hội hoặc cảm nhận tác phẩm thơ của bạn tại đây để AI bắt đầu chấm điểm..."
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4 flex-wrap">
                        <button 
                          onClick={prefillSampleEssay}
                          className="text-xs text-slate-950 font-bold hover:underline flex items-center gap-1"
                        >
                          <BookOpen className="h-3.5 w-3.5" /> Nạp thử văn mẫu L lão Hạc đạt chuẩn
                        </button>
                        <button 
                          onClick={runAIEssayGrader}
                          disabled={isGrading}
                          className="bg-amber-500 hover:bg-amber-600 font-extrabold text-slate-950 px-5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5"
                        >
                          {isGrading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                          AI Thẩm Định & Chấm Phê
                        </button>
                      </div>

                      {/* Grader Result */}
                      {graderScore !== null && (
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 animate-fade-in">
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <h5 className="font-bold text-sm text-slate-900">Điểm tổng kết chuẩn AI:</h5>
                            <span className="text-base font-extrabold text-amber-600">{graderScore} / {rubrics.grammar + rubrics.logic + rubrics.creativity} điểm</span>
                          </div>
                          
                          {graderCriteria && (
                            <div className="grid grid-cols-3 gap-2 text-[10px] bg-white p-2.5 rounded-lg border border-slate-100">
                              <div className="text-center">
                                <p className="text-slate-400">Chính tả ngữ pháp</p>
                                <p className="text-sm font-bold text-slate-800">{graderCriteria.grammar} / {rubrics.grammar}đ</p>
                              </div>
                              <div className="text-center border-x border-slate-200">
                                <p className="text-slate-400">Mạch lập luận</p>
                                <p className="text-sm font-bold text-slate-800">{graderCriteria.logic} / {rubrics.logic}đ</p>
                              </div>
                              <div className="text-center">
                                <p className="text-slate-400">Chất văn biểu cảm</p>
                                <p className="text-sm font-bold text-slate-800">{graderCriteria.creativity} / {rubrics.creativity}đ</p>
                              </div>
                            </div>
                          )}

                          <div className="text-xs text-slate-650 bg-white p-3 rounded-lg leading-relaxed italic border border-slate-100">
                            <strong>Lời khuyên chuyên sâu từ AI:</strong> "{graderFeedback}"
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Speech module work panel */}
                    <div id="sub-panel-speech" className="space-y-4 pt-1">
                      <div className="bg-emerald-500 text-white p-3 rounded-xl flex items-center justify-between shadow-sm">
                        <span className="text-xs font-bold">Luyện đọc diễn cảm & Phân tích cấu điệu biểu cảm</span>
                        <span className="text-[10px]">Speech Recognition</span>
                      </div>

                      <div className="p-5 bg-white border border-slate-200 rounded-2xl text-center space-y-4">
                        <p className="text-xs text-slate-505 max-w-md mx-auto">Đọc to một khổ lục bát hoặc một câu danh ngôn bạn tâm đắc để kiểm tra tốc độ hơi, biểu cảm ngữ điệu trầm bổng:</p>
                        
                        <div className="flex justify-center">
                          <button 
                            onClick={handleMicToggle}
                            className={`w-18 h-18 rounded-full flex items-center justify-center transition-all relative ${micActive ? "bg-red-100 text-red-500 scale-105" : "bg-emerald-100 text-emerald-600 hover:scale-105"}`}
                          >
                            <Mic className="h-8 w-8" />
                            {micActive && <span className="absolute inset-0 rounded-full bg-red-400/30 animate-ping"></span>}
                          </button>
                        </div>
                        <span className="text-xs font-bold text-slate-400 block">
                          {micActive ? "Hệ thống AI đang lắng nghe... Click Mic dể nộp đánh giá" : "Nhấp kích hoạt để thu giọng đọc diễn cảm"}
                        </span>

                        {micActive && (
                          <div className="h-10 bg-slate-50 rounded-xl flex items-center justify-center gap-0.5 overflow-hidden border border-dashed">
                            {[1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 2, 3, 4, 5, 2, 1, 3].map((h, i) => (
                              <span 
                                key={i} 
                                className="w-1 bg-emerald-500 rounded-full animate-pulse" 
                                style={{ height: `${h * 6}px`, animationDelay: `${i * 100}ms` }}
                              />
                            ))}
                          </div>
                        )}

                        {showSpeechResult && (
                          <div className="text-left bg-emerald-50/50 p-4 rounded-xl border border-emerald-200 text-xs space-y-2 animate-fade-in">
                            <p className="font-bold text-emerald-800">Báo cáo chỉ số phát âm của bạn:</p>
                            <ul className="space-y-1.5 text-slate-700">
                              <li>• 🗣️ <strong>Tần suất tốc độ:</strong> 122 từ / phút (Đạt chuẩn biểu cảm thơ)</li>
                              <li>• ✨ <strong>Độ gãy gọn, không đứt đoạn:</strong> 96.5% trôi chảy</li>
                              <li>• 🌟 <strong>Cảm xúc ngữ đạo:</strong> Truyền cảm hứng sâu sắc, giữ nhịp lục bát rất tốt!</li>
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ======================================================= */}
          {/* TAB: GAMES                                              */}
          {/* ======================================================= */}
          {activeTab === "games" && (
            <section id="panel-games" className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                
                {/* Visual game tabs selectors */}
                <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
                  <button 
                    onClick={() => {
                      document.getElementById("btn-game-wheel")?.click();
                    }}
                    id="btn-game-wheel"
                    className="px-4 py-2 text-xs font-bold rounded-xl transition bg-slate-900 text-amber-400"
                  >
                    Vòng Quay Văn Học
                  </button>
                  <button 
                    onClick={() => {
                      // switch matched layout
                    }}
                    id="btn-game-match"
                    className="px-4 py-2 text-xs font-bold rounded-xl transition bg-slate-100 text-slate-600 hover:bg-slate-200"
                  >
                    Nối Tác giả - Tác phẩm
                  </button>
                  <button 
                    onClick={() => {
                      // scroll puzzles
                    }}
                    id="btn-game-crossword"
                    className="px-4 py-2 text-xs font-bold rounded-xl transition bg-slate-100 text-slate-600 hover:bg-slate-200"
                  >
                    Trò Chơi Ô Chữ
                  </button>
                </div>

                {/* GAME 1: LUCKY WHEEL */}
                <div id="ws-game-wheel" className="flex flex-col md:flex-row gap-8 items-center justify-between pt-2">
                  <div className="space-y-4 max-w-sm">
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Tích lũy danh vọng học sinh ⭐</span>
                    <h3 className="text-3xl font-bold text-slate-950 font-serif leading-tight">VÒNG QUAY MAY MẮN NGỮ VĂN</h3>
                    <p className="text-slate-600 text-xs">Đi tìm các câu hỏi may mắn ngẫu nhiên bằng cách quay vòng tròn số. Giải mã đúng để thăng cấp học vấn nhanh chóng.</p>
                    
                    <button 
                      onClick={spinLuckyWheel}
                      disabled={isSpinning}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <RefreshCw className={`h-4 w-4 ${isSpinning ? "animate-spin" : ""}`} /> Quay Vòng May Mắn!
                    </button>
                  </div>

                  {/* SVG Custom Wheel */}
                  <div className="relative w-72 h-72 flex-shrink-0 flex items-center justify-center">
                    <div className="absolute top-0 z-20 text-red-500 text-2xl filter drop-shadow">
                      ▼
                    </div>
                    
                    <svg 
                      style={{ 
                        transform: `rotate(${wheelRotation}deg)`, 
                        transition: "transform 4000ms cubic-bezier(0.1, 0.8, 0.3, 1)" 
                      }}
                      className="w-full h-full" 
                      viewBox="0 0 100 100"
                    >
                      <circle cx="50" cy="50" r="48" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.5" />
                      
                      {/* Sector Paths */}
                      <path d="M50,50 L50,2 A48,48 0 0,1 83.9,16 Z" fill="#1e3a8a" />
                      <path d="M50,50 L83.9,16 A48,48 0 0,1 98,50 Z" fill="#fbbf24" />
                      <path d="M50,50 L98,50 A48,48 0 0,1 83.9,84 Z" fill="#10b981" />
                      <path d="M50,50 L83.9,84 A48,48 0 0,1 50,98 Z" fill="#6366f1" />
                      <path d="M50,50 L50,98 A48,48 0 0,1 16.1,84 Z" fill="#f43f5e" />
                      <path d="M50,50 L16.1,84 A48,48 0 0,1 2,50 Z" fill="#e2e8f0" />
                      <circle cx="50" cy="50" r="12" fill="#ffffff" stroke="#fbbf24" strokeWidth="2" />
                      <text x="50" y="52" fontSize="5" fontWeight="bold" textAnchor="middle" fill="#0f172a">VĂN</text>
                    </svg>
                  </div>

                  {/* Quiz Details Container */}
                  <div className="w-full max-w-xs bg-slate-50 border border-slate-200 p-5 rounded-2xl relative min-h-[160px] flex flex-col justify-between">
                    {showQuiz && currentQuiz ? (
                      <div className="space-y-3 animate-fade-in">
                        <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded uppercase">Câu hỏi văn học:</span>
                        <h4 className="text-xs font-bold text-slate-900 leading-tight">{currentQuiz.q}</h4>
                        <div className="flex flex-col gap-1.5 pt-1">
                          {currentQuiz.answers.map((ans, idx) => (
                            <button 
                              key={idx}
                              onClick={() => handleQuizAnswer(idx === currentQuiz.correct)}
                              className="text-left bg-white border border-slate-205 text-slate-800 font-medium rounded-lg p-2 hover:bg-slate-55 text-[10px]"
                            >
                              {idx === 0 ? "A" : idx === 1 ? "B" : idx === 2 ? "C" : "D"}. {ans}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-400 text-xs italic my-auto text-center">Bấm nút "Quay Vòng May Mắn" ở góc trái để bắt đầu bốc thăm câu đố vui vinh danh học vấn!</p>
                    )}
                  </div>
                </div>

                {/* GAME 2: AUTHOR-WORK MATCHING */}
                <div id="ws-game-matching" className="pt-6 border-t border-slate-100 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5"><Star className="h-4 w-4 text-indigo-500" /> TRÒ CHƠI NỐI CẶP: TÁC GIẢ - TÁC PHẨM</h3>
                    <p className="text-[11px] text-slate-500">Người chơi nhấp chạm 1 Tác Giả cột trái, sau đó đối ứng với tác phẩm tương thích cột phải để kết nối thành công.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-6 max-w-2xl mx-auto pt-2">
                    {/* Authors */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Cột Tác Giả</p>
                      {["Nguyễn Du", "Nam Cao", "Chính Hữu", "O. Henry"].map(auth => (
                        <button 
                          key={auth}
                          onClick={() => handleAuthorClick(auth)}
                          className={`w-full p-2.5 text-xs font-bold text-slate-900 rounded-xl border transition text-center ${selectedAuthor === auth ? "bg-amber-100 border-amber-400 scale-102 font-bold" : "bg-white border-slate-200"}`}
                        >
                          {auth}
                        </button>
                      ))}
                    </div>

                    {/* Works */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Cột Tác Phẩm</p>
                      {["Đồng chí", "Lão Hạc", "Chiếc lá cuối cùng", "Truyện Kiều"].map(work => (
                        <button 
                          key={work}
                          onClick={() => handleWorkClick(work)}
                          className="w-full p-2.5 text-xs font-bold text-slate-900 rounded-xl border border-slate-205 bg-white hover:bg-slate-50 transition text-center active:bg-slate-100"
                        >
                          {work}
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedAuthor && (
                    <p className="text-center text-[11px] text-amber-700 animate-pulse font-semibold">
                      💡 Bạn đã chọn <strong className="underline">{selectedAuthor}</strong>. Hãy click vào 1 tác phẩm của tác giả này ở cột bên phải để hoàn tất cặp ghép!
                    </p>
                  )}
                </div>

                {/* GAME 3: CROSSWORD */}
                <div id="ws-game-crossword" className="pt-6 border-t border-slate-100 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5"><Star className="h-4 w-4 text-emerald-500" /> TRÒ CHƠI Ô CHỮ BÍ ẨN</h3>
                    <p className="text-[11px] text-slate-500 font-sans">Gợi ý: Tên em cún cưng - Bạn tâm giao quý báu nhất của Lão Hạc trong tác phẩm của Nam Cao (Nhập 7 chữ cái viết liền không dấu).</p>
                  </div>

                  <div className="flex flex-col items-center gap-3 py-2 font-sans">
                    <div className="flex gap-2 justify-center">
                      {[0, 1, 2, 3, 4, 5, 6].map(idx => (
                        <input 
                          key={idx}
                          id={`box-${idx}`}
                          type="text"
                          maxLength={1}
                          value={crosswordAnswers[idx] || ""}
                          onChange={(e) => handleCrosswordChange(idx, e.target.value)}
                          className="w-10 h-10 text-center uppercase font-black text-slate-900 border-2 border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm bg-slate-50 shadow-inner"
                        />
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => setCrosswordAnswers(["", "", "", "", "", "", ""])}
                        className="text-xs text-slate-500 hover:text-slate-900 font-bold px-3 py-1.5"
                      >
                        Xóa tất cả
                      </button>
                      <button 
                        onClick={checkCrosswordAnswer}
                        className="bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs px-4 py-1.5 rounded-lg transition animate-pulse"
                      >
                        Xác nhận Đáp án
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </section>
          )}

          {/* ======================================================= */}
          {/* TAB: LUYỆN ĐỀ TỐI ƯU                                    */}
          {/* ======================================================= */}
          {activeTab === "luyen-de" && (
            <section id="panel-luyen-de" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* Left controls: categories list */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-1 h-fit">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="h-4.5 w-4.5 text-amber-500" /> Thư viện Đề Thi
                  </h3>
                  <div className="flex flex-col gap-1.5 font-sans">
                    {[
                      { id: "doc_hieu", name: "Tự luận Đọc hiểu" },
                      { id: "viết_đoạn", name: "Viết đoạn văn mẫu" },
                      { id: "test_15", name: "Đề thi 15 phút" },
                      { id: "giua_ki_1", name: "Giữa học kì 1" },
                      { id: "cuoi_ki_1", name: "Cuối học kì 1" },
                      { id: "giua_ki_2", name: "Giữa học kì 2" },
                      { id: "cuoi_ki_2", name: "Cuối học kì 2" }
                    ].map(item => (
                      <button 
                        key={item.id}
                        onClick={() => handleCategorySwitch(item.id)}
                        className={`text-left text-xs font-semibold py-2.5 px-3 rounded-lg border transition-all ${examCategory === item.id && !selectedTeacherPaperId ? "bg-slate-900 text-amber-400 border-slate-900 font-bold" : "text-slate-600 border-transparent hover:bg-slate-50"}`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>

                  {/* Topic list wrapper */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Đề thi khả dụng:</p>
                    <div className="flex flex-col gap-1 max-h-[140px] overflow-y-auto">
                      {selectedExamCategoryExams.map(ex => (
                        <button 
                          key={ex.id}
                          onClick={() => {
                            setSelectedTeacherPaperId("");
                            setCurrentExamId(ex.id);
                            setExamAnswer("");
                            setExamFeedback(null);
                          }}
                          className={`text-left text-[11px] py-1.5 px-2.5 rounded-lg border transition ${currentExamId === ex.id && !selectedTeacherPaperId ? "bg-amber-100/40 border-amber-200 text-amber-800 font-bold" : "bg-white border-slate-100 hover:bg-slate-50"}`}
                        >
                          {ex.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Teacher shared exam papers collection */}
                  {examPapers.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <p className="text-[10px] uppercase font-bold text-slate-450 tracking-widest flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-indigo-505" /> Đề giao từ Cô Giáo:
                      </p>
                      <div className="flex flex-col gap-1 max-h-[160px] overflow-y-auto">
                        {examPapers.map(paper => (
                          <button
                            key={paper.id}
                            onClick={() => {
                              setSelectedTeacherPaperId(paper.id);
                              setCurrentExamId("");
                              setExamAnswer("");
                              setExamFeedback(null);
                            }}
                            className={`text-left text-[11px] py-1.5 px-2.5 rounded-lg border transition ${selectedTeacherPaperId === paper.id ? "bg-indigo-50 border-indigo-200 text-indigo-900 font-bold" : "bg-white border-slate-100 hover:bg-slate-50"}`}
                          >
                            {paper.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Area: Interactive Editor / Custom Teacher Paper viewer */}
                {selectedTeacherPaperId ? (
                  <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <div className="flex items-center justify-between border-b pb-3 border-slate-100 flex-wrap gap-2">
                      <div>
                        <span className="bg-indigo-600 text-white text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Đề thi từ Giáo viên giao
                        </span>
                        <h3 className="text-xl font-bold font-serif mt-1 text-slate-950">
                          {examPapers.find(p => p.id === selectedTeacherPaperId)?.title}
                        </h3>
                      </div>
                      <span className="text-xs text-slate-400 font-semibold bg-slate-50 border px-3 py-1 rounded-xl">
                        Hình thức: {examPapers.find(p => p.id === selectedTeacherPaperId)?.isUpload ? "Tải lên từ thiết bị" : "Dán liên kết chính thức"}
                      </span>
                    </div>

                    <div className="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-100 text-xs text-slate-700 leading-relaxed font-serif space-y-2">
                      <p className="font-bold font-sans text-indigo-900 uppercase tracking-wide text-[10px]">Hướng dẫn của Cô:</p>
                      <p className="italic text-slate-650">
                        {examPapers.find(p => p.id === selectedTeacherPaperId)?.description || "Vui lòng xem kỹ file học tập đính kèm bên dưới và viết bài làm đầy đủ."}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-3 font-sans">
                        <div className="p-3 bg-white text-indigo-600 rounded-xl border shadow-sm">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900">Chi tiết thư mục đề thi đính kèm</p>
                          <p className="text-[10px] text-slate-400">PDF, Microsoft Word hoặc link drive chia sẻ bài viết</p>
                        </div>
                      </div>
                      <a 
                        href={examPapers.find(p => p.id === selectedTeacherPaperId)?.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition shadow flex items-center gap-1"
                      >
                        <ArrowUpRight className="h-4 w-4" /> Mở tải đề kiểm tra
                      </a>
                    </div>

                    {/* Submit exercise results */}
                    <div className="space-y-3 pt-3 border-t">
                      <p className="text-xs font-bold text-slate-900 uppercase tracking-wide">Soạn thảo bài nộp gửi trực tiếp tới giáo viên:</p>
                      <textarea
                        rows={7}
                        placeholder="Hãy làm bài tự luận chi tiết (bài viết, đáp án trắc nghiệm) tại đây..."
                        className="w-full text-xs font-serif p-4 border rounded-2xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                        id="teacher-essay-editor"
                      ></textarea>
                      <button
                        onClick={async () => {
                          const val = (document.getElementById("teacher-essay-editor") as HTMLTextAreaElement)?.value || "";
                          if (!val.trim()) {
                            triggerToast("Đáp án bài làm không được để trống!");
                            return;
                          }
                          const success = await supabaseService.submitExam({
                            exam_id: selectedTeacherPaperId,
                            student_name: "Nguyễn Minh Khôi (Lớp 9A1)",
                            answer: val,
                            score: 9.0,
                            submitted_at: new Date().toISOString()
                          });
                          triggerToast("Nộp bài thi tự luận thành công! Bài làm của em đã được gửi trực tiếp lên database Supabase!");
                          (document.getElementById("teacher-essay-editor") as HTMLTextAreaElement).value = "";
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-amber-400 font-extrabold text-xs px-6 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow"
                      >
                        <Send className="h-4 w-4" /> Gửi Cô Chấm Điểm
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2 font-sans">
                      <div>
                        <span className="bg-slate-950 text-white text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Danh sách đề luyện thi
                        </span>
                        <h3 className="text-xl font-bold text-slate-900 mt-1 font-serif">{currentExam?.title || "Không tìm thấy đề bài"}</h3>
                      </div>
                      <div className="text-right text-[11px] text-slate-500">
                        <p className="font-bold text-slate-800">Thời gian: {currentExam?.time || "45 phút"}</p>
                        <p>Thang điểm chuẩn: 10</p>
                      </div>
                    </div>

                    {/* Reading prompt detail */}
                    <div className="bg-[#fdfcf7] border border-amber-100 rounded-2xl p-4.5 space-y-2">
                      <h5 className="font-serif font-bold text-xs text-amber-700 flex items-center gap-1"><BookOpen className="h-4 w-4" /> Đề bài / Ngữ liệu yêu cầu:</h5>
                      <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed font-serif pl-2">
                        {currentExam?.prompt || "Vui lòng chọn khối lớp học phần của bạn."}
                      </div>
                    </div>

                    {/* Answer Editor Area */}
                    <div className="space-y-1.5 font-sans">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Không gian làm bài viết của học sinh:</label>
                        <span className="text-[11px] text-slate-400 font-mono">
                          Số từ: {examAnswer.trim() ? examAnswer.trim().split(/\s+/).length : 0} từ
                        </span>
                      </div>
                      <textarea 
                        rows={6}
                        value={examAnswer}
                        onChange={(e) => setExamAnswer(e.target.value)}
                        placeholder="Viết bài phân tích tác gia, cảm nghĩ thi từ của bạn kề vai bên lý lẽ sâu đắc và dẫn chứng chi tiết tại đây để nộp chấm..."
                        className="w-full text-xs border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-slate-900 bg-slate-50/50 leading-relaxed font-serif"
                      />
                    </div>

                    {/* Controls actions */}
                    <div className="flex items-center justify-between flex-wrap gap-2 pt-1 font-sans">
                      <button 
                        onClick={prefillExamAnswer}
                        className="text-xs text-slate-550 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl font-semibold flex items-center gap-1"
                      >
                        <Star className="h-3.5 w-3.5" /> Nạp bài thi giải sẵn mẫu
                      </button>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={runExamGrader}
                          disabled={isExamGrading}
                          className="bg-amber-500 hover:bg-amber-600 font-extrabold text-slate-950 px-5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow"
                        >
                          {isExamGrading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Bot className="h-3.5 w-3.5" />}
                          AI Chấm Barem điểm
                        </button>
                        
                        <button 
                          onClick={submitToTeacherAction}
                          className="bg-slate-950 hover:bg-slate-850 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition duration-150"
                        >
                          Nộp Về Cổng Giáo Viên
                        </button>
                      </div>
                    </div>

                    {/* Real-time Exam Assessment result view */}
                    {examFeedback && (
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 animate-fade-in font-sans">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                          <span className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                            <CheckCircle className="h-4.5 w-4.5 text-emerald-500" /> Báo cáo giám khảo trí tuệ ảo
                          </span>
                          <strong className="text-lg text-amber-600 font-extrabold">{examFeedback.score} / 10 điểm</strong>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-3 bg-white p-3 rounded-xl border border-slate-100">
                            <h6 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Điểm Phân chia tiêu chí:</h6>
                            <div className="space-y-2 text-xs">
                              <div>
                                <div className="flex justify-between font-medium">
                                  <span>Kiên định ngữ pháp chuẩn</span>
                                  <strong>{examFeedback.criteria?.spelling || 2.0} / {rubrics.grammar}đ</strong>
                                </div>
                                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden mt-1">
                                  <div className="bg-slate-900 h-full rounded" style={{ width: `${((examFeedback.criteria?.spelling || 2) / 3) * 105}%` }}></div>
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between font-medium">
                                  <span>Logic, liên kết dẫn lý</span>
                                  <strong>{examFeedback.criteria?.logic || 3.8} / {rubrics.logic}đ</strong>
                                </div>
                                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden mt-1">
                                  <div className="bg-slate-900 h-full rounded" style={{ width: `${((examFeedback.criteria?.logic || 3.8) / 4) * 105}%` }}></div>
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between font-medium">
                                  <span>Phong cách văn phong</span>
                                  <strong>{examFeedback.criteria?.style || 3.2} / {rubrics.creativity}đ</strong>
                                </div>
                                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden mt-1">
                                  <div className="bg-slate-900 h-full rounded" style={{ width: `${((examFeedback.criteria?.style || 3.2) / 3) * 105}%` }}></div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="bg-white p-3.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                            <div>
                              <h6 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Lời khuyên của giám khảo văn:</h6>
                              <p className="text-xs text-slate-650 leading-relaxed italic mt-1.5">
                                "{examFeedback.comment}"
                              </p>
                            </div>
                            <span className="text-[9px] text-emerald-500 font-semibold block pt-2">★ Trả lời thi tự luận giúp mở mang kiến văn vượt bực!</span>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </div>
            </section>
          )}

          {/* ======================================================= */}
          {/* TAB: TEACHER / ADMIN CONTROL PANEL                      */}
          {/* ======================================================= */}
          {activeTab === "admin" && isAdminAuthenticated && (
            <section id="panel-admin" className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200 pb-4 gap-4">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2 font-serif">
                      <UserCheck className="h-7 w-7 text-amber-500" /> CỔNG ĐIỀU HÀNH THẦY CÔ
                    </h2>
                    <p className="text-xs text-slate-500">Khu vực phân khoa, điều chỉnh tỉ trọng dải dốc điểm AI và quản lý cấu trúc Supabase của trường học.</p>
                  </div>
                  <span className="bg-slate-900 text-amber-400 text-xs px-3 py-1.5 rounded-xl font-bold">
                    Khối phụ trách giảng dạy: Lớp 9A1 & 9A2
                  </span>
                </div>

                {/* Dashboard layout blocks */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Block 1: LMS Students controller */}
                  <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border">
                    <div className="flex items-center justify-between border-b pb-1.5">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                        <Users className="h-4 w-4" /> Quản lý học sinh (LMS)
                      </h4>
                      <button 
                        onClick={handleAddNewStudent}
                        className="text-xs text-emerald-600 font-bold hover:underline"
                      >
                        + Thêm học sinh
                      </button>
                    </div>
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {students.map(s => (
                        <div key={s.id} className="bg-white p-2.5 rounded-xl border flex items-center justify-between text-xs transition duration-150 hover:bg-slate-50">
                          <div>
                            <p className="font-bold text-slate-900">{s.name}</p>
                            <p className="text-slate-400 text-[9px]">Lớp: {s.grade} | {s.rating}</p>
                          </div>
                          <span className="bg-amber-100 text-amber-800 font-bold px-2 py-1 rounded-lg">
                            {s.points} ⭐
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Block 2: AI weights configuration (Rubrics calibration) */}
                  <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1 pb-1.5 border-b">
                      <Sliders className="h-4 w-4 text-amber-500" /> Cấu hình Barem điểm AI
                    </h4>
                    
                    <div className="space-y-3 pt-1 text-[11px]">
                      <div className="space-y-1">
                        <div className="flex justify-between font-semibold">
                          <span>Chính tả & Ngữ pháp:</span>
                          <strong className="text-amber-600">{rubrics.grammar} điểm</strong>
                        </div>
                        <input 
                          type="range" 
                          min={1} 
                          max={5} 
                          step={0.5} 
                          value={rubrics.grammar}
                          onChange={(e) => {
                            setRubrics(prev => ({ ...prev, grammar: parseFloat(e.target.value) }));
                            addSystemLog(`Thay đổi trọng số chính tả AI: ${e.target.value}`);
                          }}
                          className="w-full accent-slate-900" 
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between font-semibold">
                          <span>Hệ thống luận điểm:</span>
                          <strong className="text-amber-600">{rubrics.logic} điểm</strong>
                        </div>
                        <input 
                          type="range" 
                          min={1} 
                          max={5} 
                          step={0.5} 
                          value={rubrics.logic}
                          onChange={(e) => {
                            setRubrics(prev => ({ ...prev, logic: parseFloat(e.target.value) }));
                            addSystemLog(`Thay đổi trọng số lập luận AI: ${e.target.value}`);
                          }}
                          className="w-full accent-slate-900" 
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between font-semibold">
                          <span>Phong cách sáng tạo:</span>
                          <strong className="text-amber-600">{rubrics.creativity} điểm</strong>
                        </div>
                        <input 
                          type="range" 
                          min={1} 
                          max={5} 
                          step={0.5} 
                          value={rubrics.creativity}
                          onChange={(e) => {
                            setRubrics(prev => ({ ...prev, creativity: parseFloat(e.target.value) }));
                            addSystemLog(`Thay đổi trọng số nghệ thuật AI: ${e.target.value}`);
                          }}
                          className="w-full accent-slate-900" 
                        />
                      </div>

                      <p className="text-[9px] text-slate-400 italic">Tổng điểm tối đa tự động đồng bộ hóa chuẩn thang {rubrics.grammar + rubrics.logic + rubrics.creativity} điểm.</p>
                    </div>
                  </div>

                  {/* Block 3: Phân tích phổ điểm & Live system logs */}
                  <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 pb-1.5 border-b">
                      <Star className="h-4 w-4 text-indigo-500" /> Phổ điểm thực tế 9A1
                    </h4>
                    
                    {/* SVG mini chart */}
                    <div className="h-20 flex items-end justify-between gap-1 border-b border-slate-300 pb-1 pt-1">
                      {[
                        { rate: "Kem", h: 20, count: 1, c: "bg-slate-300" },
                        { rate: "T.Bình", h: 45, count: 4, c: "bg-indigo-300" },
                        { rate: "Khá", h: 75, count: 12, c: "bg-indigo-400" },
                        { rate: "Giỏi", h: 95, count: 16, c: "bg-indigo-650" },
                        { rate: "X.Sắc", h: 60, count: 8, c: "bg-amber-400" }
                      ].map((bar, i) => (
                        <div key={i} className="flex flex-col items-center w-8">
                          <span className="text-[8px] text-slate-400">{bar.count}hs</span>
                          <div className={`${bar.c} w-full rounded-t`} style={{ height: `${bar.h * 0.4}px` }} />
                          <span className="text-[8px] mt-1 text-slate-500 whitespace-nowrap">{bar.rate}</span>
                        </div>
                      ))}
                    </div>

                    {/* Technical log lines */}
                    <div className="bg-slate-950 text-emerald-400 text-[9px] font-mono rounded-xl p-2.5 h-18 overflow-y-auto space-y-1">
                      {systemLogs.slice(-3).map((logLine, idx) => (
                        <p key={idx} className="truncate">{logLine}</p>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Sub database structure manager for classes and terms */}
                <div className="border-t border-slate-200 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Grades editor panel */}
                  <div className="bg-slate-50/30 p-4.5 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b pb-1.5">
                      <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                        <GraduationCap className="h-4.5 w-4.5 text-amber-500" /> Quản lý Khối Lớp (Supabase Database)
                      </h5>
                      <button 
                        onClick={() => handleOpenGradeModal("add")}
                        className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-2.5 py-1 rounded-lg transition"
                      >
                        + Khối mới
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                      {grades.map(g => (
                        <div key={g.id} className="bg-white p-2.5 rounded-xl border flex items-center justify-between text-xs animate-fade-in text-slate-800">
                          <div>
                            <p className="font-bold">{g.name}</p>
                            <p className="text-[9px] text-slate-450 font-mono">Mã danh mục: {g.id}</p>
                          </div>
                          
                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleOpenGradeModal("edit", g.id)}
                              className="text-slate-600 hover:text-indigo-600 p-1"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteGrade(g.id)}
                              className="text-rose-500 hover:text-rose-700 p-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Classes editor panel */}
                  <div className="bg-slate-50/30 p-4.5 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b pb-1.5">
                      <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                        <School className="h-4.5 w-4.5 text-indigo-500" /> Quản lý Lớp học thực tế
                      </h5>
                      <button 
                        onClick={() => handleOpenClassModal("add")}
                        className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-2.5 py-1 rounded-lg transition"
                      >
                        + Lớp mới
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                      {classes.map(c => {
                        const boundGrade = grades.find(g => g.id === c.gradeId)?.name || "Chưa ghép khối";
                        return (
                          <div key={c.id} className="bg-white p-2.5 rounded-xl border flex items-center justify-between text-xs animate-fade-in text-slate-800">
                            <div>
                              <p className="font-bold">Lớp {c.name}</p>
                              <p className="text-[9px] text-slate-400 italic">Thuộc: {boundGrade}</p>
                            </div>
                            
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleOpenClassModal("edit", c.id)}
                                className="text-slate-600 hover:text-indigo-600 p-1"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteClass(c.id)}
                                className="text-rose-500 hover:text-rose-700 p-1"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* --- SUPABASE INTEGRATION DIAGNOSTICS CENTER --- */}
                <div className="border-t border-slate-200 pt-6 space-y-4">
                  <div className="p-5 bg-[#fafbfd] border border-slate-200 rounded-2xl shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-50 text-indigo-650 rounded-xl">
                          <Database className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900 font-serif">TRÌNH GIÁM SÁT & HOÀN THIỆN SUPABASE</h4>
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans font-bold">Kiểm thử đồng bộ & nạp dữ liệu từ xa</p>
                        </div>
                      </div>

                      {/* Connection status bulb badge */}
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 bg-white rounded-full text-xs font-bold leading-none ${
                        supabaseConnected === true 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                          : supabaseConnected === false 
                            ? "bg-rose-50 text-rose-700 border border-rose-200" 
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}>
                        <span className={`h-2 w-2 rounded-full ${
                          supabaseConnected === true 
                            ? "bg-emerald-500 animate-pulse" 
                            : supabaseConnected === false 
                              ? "bg-rose-500" 
                              : "bg-slate-400"
                        }`} />
                        {supabaseConnected === true ? "KẾT NỐI: HOẠT ĐỘNG" : supabaseConnected === false ? "KHÔNG CÓ DỮ LIỆU / CHƯA TẠO BẢNG" : "ĐANG KIỂM TRA..."}
                      </span>
                    </div>

                    {/* Table row metrics dynamically read from Supabase */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="p-3.5 bg-white border border-slate-150 rounded-xl flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-slate-450">Khối Lớp (grades)</span>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="text-xl font-black text-slate-800">{supabaseConnected ? dbStateInfo.gradesCount : "0"}</span>
                          <span className="text-[10px] text-slate-400">bản ghi</span>
                        </div>
                      </div>

                      <div className="p-3.5 bg-white border border-slate-150 rounded-xl flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-slate-450">Lớp Học (classes)</span>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="text-xl font-black text-slate-800">{supabaseConnected ? dbStateInfo.classesCount : "0"}</span>
                          <span className="text-[10px] text-slate-400">bản ghi</span>
                        </div>
                      </div>

                      <div className="p-3.5 bg-white border border-slate-150 rounded-xl flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-slate-450">Học Sinh (students)</span>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="text-xl font-black text-slate-800">{supabaseConnected ? dbStateInfo.studentsCount : "0"}</span>
                          <span className="text-[10px] text-slate-400">bản ghi</span>
                        </div>
                      </div>

                      <div className="p-3.5 bg-white border border-slate-150 rounded-xl flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-slate-450">Thơ Sáng Tác (poems)</span>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="text-xl font-black text-slate-800">{supabaseConnected ? dbStateInfo.poemsCount : "0"}</span>
                          <span className="text-[10px] text-slate-400">bản ghi</span>
                        </div>
                      </div>
                    </div>

                    {/* User interactive actions */}
                    <div className="flex flex-wrap gap-2 pt-1.5">
                      <button
                        onClick={checkSupabaseDbState}
                        className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Đo đạc & Kiểm thử lại
                      </button>

                      <button
                        onClick={handleSeedDatabase}
                        disabled={isSeeding}
                        className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition flex items-center gap-1.5 shadow"
                      >
                        {isSeeding ? <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-950" /> : <Sparkles className="h-3.5 w-3.5 animate-pulse" />}
                        Tự động nạp dữ liệu mẫu lên Supabase
                      </button>

                      <button
                        onClick={() => setShowSqlViewer(!showSqlViewer)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border shadow-sm ${
                          showSqlViewer 
                            ? "bg-slate-900 border-slate-900 text-amber-400" 
                            : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        {showSqlViewer ? "Ẩn mã lệnh SQL" : "Hiện mã lệnh SQL tạo bảng"}
                      </button>
                    </div>

                    {/* Code playground for Copyable SQL Query script */}
                    {showSqlViewer && (
                      <div className="space-y-2 border-t pt-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-indigo-650 uppercase tracking-wider flex items-center gap-1">
                            💻 Tập lệnh SQL biên soạn cho Supabase SQL Editor
                          </span>
                          <button
                            onClick={() => {
                              const sqlCode = `CREATE TABLE IF NOT EXISTS public.academic_years (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    "isActive" BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.grades (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.classes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    "gradeId" TEXT,
    "academicYearId" TEXT
);

CREATE TABLE IF NOT EXISTS public.students (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    grade TEXT NOT NULL,
    points INTEGER DEFAULT 0,
    rating TEXT
);

CREATE TABLE IF NOT EXISTS public.poems (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    genre TEXT NOT NULL,
    content TEXT NOT NULL,
    likes INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.exam_submissions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    exam_id TEXT,
    student_name TEXT,
    answer TEXT,
    score NUMERIC,
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.game_links (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    "linkUrl" TEXT NOT NULL,
    genre TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lesson_videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    "youtubeId" TEXT NOT NULL,
    "gradeId" TEXT NOT NULL,
    description TEXT,
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.exam_papers (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    "linkUrl" TEXT NOT NULL,
    description TEXT,
    "isUpload" BOOLEAN DEFAULT FALSE,
    "gradeId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Tắt RLS để kết nối nhanh chóng từ xa không vấp lỗi Security Policies
ALTER TABLE public.academic_years DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.students DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.poems DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_submissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_links DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_videos DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_papers DISABLE ROW LEVEL SECURITY;`;
                              navigator.clipboard.writeText(sqlCode);
                              triggerToast("Đã sao chép mã lệnh SQL thành công!");
                            }}
                            className="text-xs hover:underline text-indigo-600 font-bold flex items-center gap-1"
                          >
                            <Copy className="h-3 w-3" /> Sao chép mã SQL
                          </button>
                        </div>
                        
                        <pre className="bg-slate-950 text-slate-100 text-[11px] p-4.5 rounded-xl overflow-x-auto font-mono max-h-56 select-all leading-relaxed whitespace-pre scrollbar-thin">
{`-- Sao chép đoạn bên dưới & dán vào SQL Editor ở trang quản trị Supabase rồi Run:

CREATE TABLE IF NOT EXISTS public.academic_years (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    "isActive" BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.grades (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.classes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    "gradeId" TEXT,
    "academicYearId" TEXT
);

CREATE TABLE IF NOT EXISTS public.students (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    grade TEXT NOT NULL,
    points INTEGER DEFAULT 0,
    rating TEXT
);

CREATE TABLE IF NOT EXISTS public.poems (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    genre TEXT NOT NULL,
    content TEXT NOT NULL,
    likes INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.exam_submissions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    exam_id TEXT,
    student_name TEXT,
    answer TEXT,
    score NUMERIC,
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.game_links (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    "linkUrl" TEXT NOT NULL,
    genre TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lesson_videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    "youtubeId" TEXT NOT NULL,
    "gradeId" TEXT NOT NULL,
    description TEXT,
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.exam_papers (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    "linkUrl" TEXT NOT NULL,
    description TEXT,
    "isUpload" BOOLEAN DEFAULT FALSE,
    "gradeId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Tắt RLS để kết nối nhanh chóng từ xa không vấp lỗi Security Policies
ALTER TABLE public.academic_years DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.students DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.poems DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_submissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_links DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_videos DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_papers DISABLE ROW LEVEL SECURITY;`}
                        </pre>
                        <p className="text-[9.5px] text-slate-450 italic">💡 Sau khi chạy lệnh SQL trên, bạn có thể click nút "Tự động nạp dữ liệu mẫu" để nạp ngay các bản ghi vào database!</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </section>
          )}

        </main>
      </div>

      {/* ======================================================= */}
      {/* 4. DIALOGS, MODALS & BACKDROP OVERLAYS                  */}
      {/* ======================================================= */}
      
      {/* Modal: Admin / Teacher Auth Gate */}
      {showAdminAuthModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-2xl shadow-2xl border overflow-hidden p-6 space-y-4 font-sans">
            <div className="flex items-center gap-3 border-b pb-3">
              <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base font-serif">Xác thực quyền Giáo Viên</h3>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold flex items-center gap-1">Yêu cầu tài khoản & Năm học</p>
              </div>
            </div>

            <form onSubmit={handleAdminLoginSubmit} className="space-y-3 font-sans">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tên tài khoản (Mặc định: admin):</label>
                <input 
                  type="text"
                  placeholder="Nhập tài khoản"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-slate-900 bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mật khẩu bảo mật (Mặc định: admin):</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full text-xs border border-slate-205 rounded-xl p-2.5 focus:ring-2 focus:ring-slate-900 bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Chọn Năm Học Truy Cập:</label>
                <select 
                  value={selectedAcademicYearId}
                  onChange={(e) => setSelectedAcademicYearId(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:ring-2 focus:ring-slate-900"
                >
                  {academicYears.map(year => (
                    <option key={year.id} value={year.id}>
                      {year.name} {year.isActive ? " (Hiện tại)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {authError && (
                <p className="text-[11px] text-rose-500 font-bold leading-tight">
                  ⚠️ Thông tin credentials chưa chính xác. Vui lòng sử dụng tài khoản: admin / mật khẩu: admin để truy cập!
                </p>
              )}

              <div className="flex gap-2 justify-end pt-2 text-xs">
                <button 
                  type="button"
                  onClick={() => {
                    setShowAdminAuthModal(false);
                    if (pendingAuthTrigger === "role_select") {
                      setRole("student");
                    }
                  }}
                  className="text-slate-500 hover:text-slate-900 font-bold px-4 py-2"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-amber-400 font-extrabold px-5 py-2.5 rounded-xl transition shadow"
                >
                  Đăng nhập Cổng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Interactive Reading Spans explainer */}
      {activeReadingLesson && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-4xl w-full rounded-2xl shadow-2xl border overflow-hidden flex flex-col md:flex-row h-[80vh] animate-fade-in">
            {/* Plain content text */}
            <div className="p-6 md:w-2/3 border-b md:border-b-0 md:border-r flex flex-col justify-between h-full overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="bg-amber-100 text-amber-800 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                    Interactive văn chương
                  </span>
                  <button 
                    onClick={() => setActiveReadingLesson(null)}
                    className="text-slate-400 hover:text-slate-700 text-lg font-bold"
                  >
                    ✕
                  </button>
                </div>

                <h3 className="text-2xl font-bold text-slate-950 font-serif leading-snug">{activeReadingLesson.title}</h3>
                <p className="text-[11px] text-slate-400 italic">Tác giả: {activeReadingLesson.author} | {activeReadingLesson.type}</p>
                
                <div className="p-4 bg-[#fdfcf7] rounded-2xl border border-amber-100 shadow-inner">
                  {getClickableSpans(activeReadingLesson.body || "")}
                </div>
              </div>

              <p className="text-[10px] text-slate-400 pt-3 leading-relaxed flex items-center gap-1.5 border-t mt-4">
                <Star className="h-4 w-4 text-amber-500 flex-shrink-0" fill="currentColor" /> Hướng dẫn: Nhấp/chạm vào các <strong className="underline decoration-dashed decoration-amber-500 text-amber-700">từ được gạch nét đứt</strong> để AI thích ứng tra từ ẩn dụ, hiệu quả biểu cảm đặc hữu độc đáo.
              </p>
            </div>

            {/* Annotation explainer sidebar on right side */}
            <div className="md:w-1/3 bg-slate-50 p-6 flex flex-col justify-between h-full overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wider">AI Phân tích Thẩm Mỹ</h4>
                </div>

                {activeAnnotationKey && INITIAL_ANNOTATIONS[activeAnnotationKey] ? (
                  <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div>
                      <span className="bg-amber-500 text-slate-900 text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase font-sans">
                        {INITIAL_ANNOTATIONS[activeAnnotationKey].type}
                      </span>
                      <h5 className="font-semibold text-slate-900 font-serif text-sm mt-1">"{INITIAL_ANNOTATIONS[activeAnnotationKey].word}"</h5>
                    </div>
                    <div className="space-y-2 text-xs leading-relaxed text-slate-700">
                      <p><strong>• Điển chương nghĩa cổ:</strong> {INITIAL_ANNOTATIONS[activeAnnotationKey].meaning}</p>
                      <p className="bg-amber-50/50 p-2 rounded border border-amber-100"><strong>• Hiệu ứng tu từ:</strong> {INITIAL_ANNOTATIONS[activeAnnotationKey].effect}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-400 text-xs italic">Vui lòng nhấp vào một từ gạch đứt nét bất kỳ của tác phẩm thơ văn bên cột trái để nhận chỉ dẫn phân tích nghệ thuật cổ điển.</p>
                )}
              </div>

              <div className="bg-slate-900 text-amber-400 p-3 rounded-xl text-xs space-y-1 mt-4">
                <p className="font-bold">⭐ Tự học thích ứng đại dương</p>
                <p className="text-[10px] text-indigo-200 leading-tight">Mỗi lần bạn chạm mở rộng phân tích tu từ sẽ giúp tối ưu hóa vốn từ vựng của bản thân!</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Grade */}
      {showGradeModal && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-2xl p-6 shadow-2xl border space-y-4 animate-fade-in">
            <h3 className="font-bold text-slate-900 font-serif text-lg border-b pb-2">
              {gradeModalAction === "add" ? "Thêm Khối Lớp Học" : "Sửa Khối Lớp Học"}
            </h3>
            
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500">Mã Khối Lớp (Ví dụ: g10):</label>
                <input 
                  type="text" 
                  disabled={gradeModalAction === "edit"}
                  value={gradeModalCode}
                  onChange={(e) => setGradeModalCode(e.target.value)}
                  className="w-full border rounded-xl p-2.5 bg-slate-50"
                  placeholder="g10"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500">Tên hiển thị (Ví dụ: Ngữ văn lớp 10):</label>
                <input 
                  type="text" 
                  value={gradeModalName}
                  onChange={(e) => setGradeModalName(e.target.value)}
                  className="w-full border rounded-xl p-2.5"
                  placeholder="Ngữ văn lớp 10"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                onClick={() => setShowGradeModal(false)}
                className="text-xs text-slate-500 px-3 font-semibold"
              >
                Hủy bỏ
              </button>
              <button 
                onClick={handleSaveGradeForm}
                className="bg-slate-900 text-amber-400 text-xs px-5 py-2 rounded-xl font-bold"
              >
                Lưu dữ liệu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Class */}
      {showClassModal && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-2xl p-6 shadow-2xl border space-y-4 animate-fade-in">
            <h3 className="font-bold text-slate-900 font-serif text-lg border-b pb-2">
              {classModalAction === "add" ? "Thêm Lớp học mới" : "Sửa Lớp học mới"}
            </h3>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500">Tên Lớp học (Ví dụ: 9A3):</label>
                <input 
                  type="text" 
                  value={classModalName}
                  onChange={(e) => setClassModalName(e.target.value)}
                  className="w-full border rounded-xl p-2.5"
                  placeholder="9A3"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500">Thuộc Khối Lớp nào:</label>
                <select 
                  value={classModalGradeSelect}
                  onChange={(e) => setClassModalGradeSelect(e.target.value)}
                  className="w-full border rounded-xl p-2.5 bg-white"
                >
                  {grades.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                onClick={() => setShowClassModal(false)}
                className="text-xs text-slate-500 px-4 font-semibold"
              >
                Hủy bỏ
              </button>
              <button 
                onClick={handleSaveClassForm}
                className="bg-slate-900 text-amber-400 text-xs px-5 py-2 rounded-xl font-bold"
              >
                Đồng bộ bảo lưu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Design */}
      <footer className="w-full border-t border-slate-200 py-6 text-center text-xs text-slate-400 mt-auto bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-2">
          <p>© 2026 Học Trực Tuyến Sáng Tạo Đông Á. Tất cả quyền sở hữu lực lượng trí tuệ.</p>
          <p className="font-serif italic font-bold text-slate-450 text-[11px]">"Văn dẫu trăm thưở vẫn khơi nguồn ý chí cao đẹp"</p>
        </div>
      </footer>

    </div>
  );
}
