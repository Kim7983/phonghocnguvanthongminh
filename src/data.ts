import { Grade, LiteratureClass, Student, Exam, Lesson, Annotation, StudentPoem, Quiz } from "./types";

export const INITIAL_GRADES: Grade[] = [
  { id: 'g6', name: 'Ngữ văn lớp 6' },
  { id: 'g7', name: 'Ngữ văn lớp 7' },
  { id: 'g8', name: 'Ngữ văn lớp 8' },
  { id: 'g9', name: 'Ngữ văn lớp 9' }
];

export const INITIAL_CLASSES: LiteratureClass[] = [
  { id: 'c9a1', name: '9A1', gradeId: 'g9' },
  { id: 'c9a2', name: '9A2', gradeId: 'g9' },
  { id: 'c8a1', name: '8A1', gradeId: 'g8' },
  { id: 'c7a1', name: '7A1', gradeId: 'g7' },
  { id: 'c6a1', name: '6A1', gradeId: 'g6' }
];

export const INITIAL_STUDENTS: Student[] = [
  { id: 'hs01', name: 'Hoàng Kim', grade: '9A1', points: 350, rating: 'Xuất sắc' },
  { id: 'hs02', name: 'Nguyễn Văn Nam', grade: '9A1', points: 280, rating: 'Khá' },
  { id: 'hs03', name: 'Phan Thị Mai', grade: '9A2', points: 310, rating: 'Giỏi' },
  { id: 'hs04', name: 'Trần Minh Đức', grade: '9A1', points: 120, rating: 'Trung bình' }
];

export const INITIAL_POEMS: StudentPoem[] = [
  {
    id: "p1",
    title: "Thương nhớ đồng quê",
    author: "Nguyễn Văn Nam",
    genre: "Thơ lục bát",
    content: "Đồng quê lúa chín vàng ươm\nKhói chiều nghi ngút thơm hương rạ nồng\nCánh cò chao lượn trên sông\nMẹ tôi nón lá lưng còng sớm khuya.",
    likes: 24
  },
  {
    id: "p2",
    title: "Mùa tựu trường mới",
    author: "Phan Thị Mai",
    genre: "Thơ tự do",
    content: "Sân trường ngập nắng vàng giòn giã\nTiếng trống rộn vang thúc giục lòng ta\nTrang vở thơm tho niềm hy vọng mới\nTa bước vào lớp, nụ cười nở hoa.",
    likes: 18
  }
];

export const INITIAL_EXAMS: Record<string, Exam[]> = {
  "doc_hieu": [
    {
      id: "dh01",
      title: "Đọc hiểu: Tác phẩm Lão Hạc",
      time: "45 phút",
      prompt: "Đọc đoạn văn sau và trả lời câu hỏi:\n\"Lão Hạc thầm lặng chuẩn bị cái chết của mình như một nghi thức thanh tẩy cuối cùng. Lão thà chọn cái chết đau đớn bằng bả chó để bảo toàn mảnh vườn, bảo toàn số tiền dành dụm cho con trai...\"\n\nCâu hỏi: Phân tích ý nghĩa biểu tượng của cái chết nhân vật Lão Hạc. Tại sao tác giả Nam Cao lại xây dựng một cái chết dữ dội đến thế?",
      sampleAnswer: "Cái chết của Lão Hạc không thuần túy là hành vi tự tử sinh học mà là một nghi thức mang tính chất thanh tẩy tâm hồn cao đẹp của một lão nông đầy tự trọng. Bằng bả chó - thứ công cụ hèn hạ nhất vốn dùng để tiêu diệt loài vật lầm lạc - lão tự phạt mình vì nghĩ rằng mình có lỗi với Cậu Vàng, đồng thời giữ trọn mảnh vườn, bảo vệ tương lai cho đứa con trai. Sự hi sinh dữ dội ấy làm toát lên lòng kiêu hãnh tuyệt đối của nhân phẩm trước áp lực của đói nghèo tiền Cách mạng.",
      rubric: { spelling: 2.0, logic: 4.0, style: 3.5, score: 9.5, comment: "Bài viết xuất sắc, lập luận chặt chẽ, hiểu sâu sắc bối cảnh văn học hiện thực." }
    },
    {
      id: "dh02",
      title: "Đọc hiểu: Kiều ở lầu Ngưng Bích",
      time: "45 phút",
      prompt: "Đọc 8 câu thơ cuối trích 'Kiều ở lầu Ngưng Bích' và trả lời câu hỏi:\n\"Buồn trông cửa bể chiều hôm...\"\n\nCâu hỏi: Biện pháp nghệ thuật tả cảnh ngụ tình được thể hiện như thế nào qua âm thanh và hình ảnh của đoạn thơ?",
      sampleAnswer: "Nghệ thuật tả cảnh ngụ tình trong đoạn thơ đạt đến mức đỉnh cao cổ điển. Điệp ngữ liên hoàn 'Buồn trông' đứng ở đầu mỗi cặp câu lục bát như các đợt sóng buồn bã chồng chất lên tâm trạng Thúy Kiều. Cảnh vật từ cánh buồm thấp thoáng, cánh hoa trôi man mác cho đến âm thanh 'ầm ầm tiếng sóng' vây quanh đều là những dự cảm hãi hùng về tương lai giông bão bấp bênh sắp ập xuống đời nàng.",
      rubric: { spelling: 2.0, logic: 3.8, style: 3.2, score: 9.0, comment: "Nhận diện xuất sắc nghệ thuật điệp ngữ và tả cảnh ngụ tình, văn phong lãng mạn mượt mà." }
    }
  ],
  "viết_đoạn": [
    {
      id: "vd01",
      title: "Viết đoạn văn: Nghị luận về sự thấu cảm",
      time: "30 phút",
      prompt: "Viết đoạn văn nghị luận khoảng 200 chữ trình bày suy nghĩ của em về vai trò của sự thấu cảm trong cuộc sống hiện đại ngày nay.",
      sampleAnswer: "Trong kỷ nguyên số hóa nơi công nghệ đang dần làm phai nhạt các kết nối truyền thống, sự thấu cảm trở thành sợi dây neo giữ bản chất nhân văn của mỗi con người. Thấu cảm không đơn giản là sự thương hại, mà đó là hành trình đặt tâm thế của mình vào hoàn cảnh của đồng loại để chia sẻ, thấu hiểu niềm đau của họ. Nhờ có thấu cảm, các bức tường định kiến hay sự thờ ơ lạnh lùng bị phá vỡ, nhường chỗ cho tình thương và sự đoàn kết xã hội bền chặt hơn.",
      rubric: { spelling: 1.8, logic: 3.5, style: 3.2, score: 8.5, comment: "Lập luận hiện đại, dẫn chứng liên hệ thực tế xã hội số sâu sắc, độ dài chuẩn xác." }
    }
  ],
  "test_15": [
    {
      id: "t15_01",
      title: "Kiểm tra 15p: Chất thơ bài Đồng chí",
      time: "15 phút",
      prompt: "Viết đoạn văn ngắn phân tích chất thơ bay bổng vút lên từ hiện thực chiến đấu khốc liệt qua hình ảnh 'Đầu súng trăng treo'.",
      sampleAnswer: "Hình ảnh 'Đầu súng trăng treo' là một phát hiện độc đáo mang đậm chất thơ của Chính Hữu. Súng và trăng - một bên là hiện thực chiến đấu sừng sững khốc liệt, một bên là vẻ đẹp thiên nhiên thanh bình, lãng mạn. Giữa núi rừng biên cương lạnh giá, hình ảnh hai thực thể ấy kề cận nhau biểu trưng cho tư thế chủ động lãng mạn của người lính. Họ cầm súng chiến đấu hôm nay chính là để bảo vệ vầng trăng hòa bình của ngày mai.",
      rubric: { spelling: 2.0, logic: 3.7, style: 3.1, score: 8.8, comment: "Cảm nhận tinh tế, văn phong giàu hình ảnh, làm bật lên được chất thép hòa quyện chất thơ." }
    }
  ],
  "giua_ki_1": [
    {
      id: "gk1_01",
      title: "Đề thi Giữa kì 1: Phẩm chất nông dân VN",
      time: "90 phút",
      prompt: "Đề bài: Phân tích vẻ đẹp nhân phẩm thanh sạch và tấn bi kịch đau đớn của người nông dân Việt Nam trước cách mạng thông qua hình tượng nhân vật Lão Hạc trong tác phẩm cùng tên của Nam Cao.",
      sampleAnswer: "Nam Cao là nhà văn của những kiếp người bần cùng nhưng đầy kiêu hãnh. Qua Lão Hạc, ông đã khắc họa trọn vẹn chân dung một lão nông giàu lòng tự trọng và đức hi sinh vô bờ bến. Bi kịch của lão là bi kịch đói nghèo đến cùng cực buộc phải chọn lựa giữa miếng ăn và lương tâm. Sự lựa chọn của lão - thà ăn bả chó để tự tử - chính là một lời tuyên ngôn nhân phẩm thép trước hiện thực xám xịt của nông thôn lúc bấy giờ.",
      rubric: { spelling: 2.0, logic: 3.5, style: 3.5, score: 9.0, comment: "Lập luận giàu chất học thuật và cảm thông sâu sắc với tư tưởng nhân đạo của Nam Cao." }
    }
  ],
  "cuoi_ki_1": [
    {
      id: "ck1_01",
      title: "Đề thi Cuối kì 1: Hình tượng người lính",
      time: "90 phút",
      prompt: "Đề bài: Phân tích và so sánh hình tượng người lính thời kỳ đầu kháng chiến chống Pháp trong bài thơ 'Đồng chí' (Chính Hữu) và thời kỳ kháng chiến chống Mỹ cứu nước.",
      sampleAnswer: "Hình tượng người lính qua các thời kỳ lịch sử luôn là mạch nguồn cảm hứng dạt dào của thơ ca Việt Nam cách mạng. Nếu người lính trong 'Đồng chí' hiện lên với gốc gác nông dân thuần phác mộc mạc, đối diện với gian lao của căn bệnh sốt rét rừng bằng tình đồng đội kề vai sát cánh ấm áp, thì người lính chống Mỹ sau này lại mang vẻ đẹp trẻ trung, can trường, kiêu bạc đầy lãng mạn. Cả hai thế hệ đều gặp nhau ở lòng yêu nước nồng nàn và lí tưởng cống hiến quên mình vì độc lập Tổ quốc.",
      rubric: { spelling: 2.0, logic: 3.8, style: 3.7, score: 9.5, comment: "Kỹ năng so sánh văn học rất chín muồi, dẫn chứng chọn lọc đa dạng và truyền cảm tốt." }
    }
  ],
  "giua_ki_2": [
    {
      id: "gk2_01",
      title: "Đề thi Giữa kì 2: Lòng tự trọng",
      time: "90 phút",
      prompt: "Đề bài: Hãy viết một bài văn nghị luận xã hội trình bày suy nghĩ của em về mối quan hệ giữa lòng tự trọng và danh dự cá nhân trong xã hội hiện đại ngày nay.",
      sampleAnswer: "Lòng tự trọng và danh dự cá nhân là những trụ cột đạo đức cốt lõi định hình nên giá trị đích thực của một con người. Tự trọng là khả năng tự đánh giá, trân quý bản thân và kiên quyết không làm điều trái với lương tâm, còn danh dự là sự ghi nhận, tôn trọng từ cộng đồng. Hai yếu tố này có mối liên kết hữu cơ chặt chẽ: người biết giữ gìn lòng tự trọng sẽ luôn hành động chuẩn mực để xứng đáng với danh dự của chính mình và xã hội.",
      rubric: { spelling: 1.9, logic: 3.6, style: 3.3, score: 8.8, comment: "Lập luận sắc bén, bố cục 3 phần rõ ràng, liên hệ tốt với xu thế hội nhập xã hội." }
    }
  ],
  "cuoi_ki_2": [
    {
      id: "ck2_01",
      title: "Đề thi Cuối kì 2: Thân phận Thúy Kiều",
      time: "90 phút",
      prompt: "Đề bài: Phân tích bi kịch cô đơn, bế tắc và tấm lòng thủy chung hiếu thảo son sắt của Thúy Kiều trong đoạn trích 'Kiều ở lầu Ngưng Bích' (Nguyễn Du).",
      sampleAnswer: "Đoạn trích 'Kiều ở lầu Ngưng Bích' là một bức tranh tâm cảnh xúc động bậc nhất trong Truyện Kiều. Nguyễn Du đã đặt nhân vật vào một không gian rợn ngợp, giam lỏng để lột tả tột cùng nỗi cô đơn bế tắc của nàng. Thế nhưng, vượt lên trên nỗi đau thân phận, Kiều vẫn dành trọn tâm tư đau đáu hướng về cha mẹ (chữ Hiếu) và người yêu Kim Trọng (chữ Tình). Nỗi nhớ thương trung hiếu vẹn toàn ấy chứng minh tâm hồn trong sạch, cao quý không hề bị hoen ố bởi hoàn cảnh lầu xanh dung tục.",
      rubric: { spelling: 2.0, logic: 3.9, style: 3.6, score: 9.5, comment: "Khắc họa xuất sắc chiều sâu tâm lý nhân vật, văn phong trang nhã và giàu cảm xúc." }
    }
  ]
};

export const INITIAL_LESSONS: Lesson[] = [
  {
    id: 'l01',
    title: 'Kiều ở lầu Ngưng Bích',
    grade: 'g9',
    skill: 'reading',
    author: 'Nguyễn Du',
    type: 'Học liệu tương tác',
    downloads: '1.2k',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?q=80&w=600&auto=format&fit=crop',
    popular: true,
    newest: false,
    body: `Trước lầu Ngưng Bích khóa xuân,\nVẻ non xa [tấm trăng gần] ở chung.\nBốn bề bát ngát xa trông,\n[Cát vàng] cồn nọ [bụi hồng] dặm kia.`
  },
  {
    id: 'l02',
    title: 'Truyện ngắn Lão Hạc',
    grade: 'g8',
    skill: 'reading',
    author: 'Nam Cao',
    type: 'Tóm tắt & Phân tích',
    downloads: '2.5k',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600&auto=format&fit=crop',
    popular: true,
    newest: false,
    body: `Lão Hạc là một lão nông nghèo sống cô quạnh một mình sau khi con trai lão phẫn chí bỏ đi làm đồn điền cao su vì nghèo, không có tiền cưới vợ. Người bạn tri kỷ và là kỷ vật duy nhất con trai để lại cho lão là một chú chó vàng mà lão gọi âu yếm là [Cậu Vàng].`
  },
  {
    id: 'l03',
    title: 'Đồng Chí',
    grade: 'g9',
    skill: 'reading',
    author: 'Chính Hữu',
    type: 'Infographic văn học',
    downloads: '3.1k',
    rating: 4,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=600&auto=format&fit=crop',
    popular: true,
    newest: true,
    body: `Quê hương anh nước mặn, đồng chua\nLàng tôi nghèo đất cày lên sỏi đá.\nAnh với tôi đôi người xa lạ\nTự phương trời chẳng hẹn quen nhau,\nSúng bên súng, [đầu bên đầu],\nĐêm rét chung chăn thành đôi tri kỷ.\n[Đồng chí!]`
  },
  {
    id: 'l04',
    title: 'Phương pháp viết đoạn văn tối ưu',
    grade: 'g7',
    skill: 'writing',
    author: 'Hội đồng Văn Học',
    type: 'Video bài giảng',
    downloads: '940',
    rating: 4,
    image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=600&auto=format&fit=crop',
    popular: true,
    newest: true
  },
  {
    id: 'l05',
    title: 'Luyện đề thi giữa học kỳ 2',
    grade: 'g9',
    skill: 'writing',
    author: 'Sở Giáo dục',
    type: 'Đề ôn tổng hợp',
    downloads: '850',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=600&auto=format&fit=crop',
    popular: false,
    newest: true
  },
  {
    id: 'l06',
    title: 'Thực hành Tiếng Việt: Nghĩa của từ',
    grade: 'g6',
    skill: 'vietnamese',
    author: 'Bộ Sách Chân Trời',
    type: 'Infographic',
    downloads: '500',
    rating: 4,
    image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=600&auto=format&fit=crop',
    popular: false,
    newest: true
  }
];

export const INITIAL_ANNOTATIONS: Record<string, Annotation> = {
  "cát vàng": {
    word: "Cát vàng",
    type: "Bút pháp tả thực ước lệ",
    meaning: "Hình ảnh tả thực cảnh cát vàng mịt mù mênh mang trải rộng hai bên bờ lầu Ngưng Bích.",
    effect: "Khắc họa thiên nhiên mênh mông, cô tịch, bủa vây bốn phía lầu Ngưng Bích, biểu lộ tình cảnh trơ trọi cô liêu của Thúy Kiều."
  },
  "bụi hồng": {
    word: "Bụi hồng",
    type: "Điển tích văn học",
    meaning: "Dịch nghĩa chữ Hán 'hồng trần', chỉ bụi sắc đỏ cuốn trên đường phố bụi bặm; trong thi ca cổ điển dùng để ẩn dụ cho dòng đời sóng gió, chốn nhân gian bão tố dập vùi.",
    effect: "Mô tả một khoảng không gian trôi dạt bấp bênh, thể hiện dự cảm ái ngại của Thúy Kiều về những tháng ngày lưu lạc phía trước."
  },
  "tấm trăng gần": {
    word: "Tấm trăng gần",
    type: "Biện pháp Nhân hóa",
    meaning: "Bầu trời bao la dường như chỉ có lầu Ngưng Bích đứng trơ trọi, Kiều chỉ biết làm bạn cùng vầng trăng treo lơ lửng cận kề bên lầu.",
    effect: "Tăng tính lãng mạn nhưng cũng đẩy sự đơn độc của Thúy Kiều lên mức cao độ khi phải đối thoại tri kỷ cùng vầng trăng khuyết vô tri."
  },
  "cậu vàng": {
    word: "Cậu Vàng",
    type: "Nhân hóa & Nghệ thuật tạo hình",
    meaning: "Con chó vàng được Lão Hạc gọi là 'Cậu Vàng' như một đứa con trai hay một người cháu nội ruột thịt trong gia đình.",
    effect: "Biểu hiện tình thương chân thành của lão nông nghèo. Đây là chỗ tựa tình cảm duy nhất giúp lão che chở nỗi đơn độc nhớ thương đứa con xa xứ."
  },
  "đầu bên đầu": {
    word: "Đầu bên đầu",
    type: "Hình ảnh Tả thực & Hoán dụ",
    meaning: "Biểu tượng hai người chiến sĩ cùng tựa sát đầu vào nhau để giữ ấm trong đêm sương rét mướt ở núi rừng Việt Bắc bấy giờ.",
    effect: "Kết nối tình cảm giai cấp sâu nặng, chung chí hướng, chung chiến hào cùng sát cánh kề vai bên nhau vượt qua ác liệt của mưa bom bão đạn."
  },
  "đồng chí!": {
    word: "Đồng chí!",
    type: "Câu đặc biệt & Nhãn tự bài thơ",
    meaning: "Câu thơ rút gọn tối giản chỉ gồm hai từ kèm dấu chấm cảm đầy sức nặng dồn nén cảm xúc bền chặt của tình bè bạn cách mạng thiêng liêng.",
    effect: "Khép lại một chặng phát triển tình cảm từ người xa lạ nghèo khó đến tri kỷ chí cốt, mở ra luồng sức mạnh phi thường gắn kết khăng khít vô biên."
  }
};

export const MOCK_QUIZZES: Quiz[] = [
  {
    q: "Ai là tác giả của tác phẩm truyện ngắn nông thôn xuất sắc 'Lão Hạc'?",
    answers: ["Chính Hữu", "Nam Cao", "Nguyễn Du", "Thạch Lam"],
    correct: 1
  },
  {
    q: "Điển tích 'Bụi hồng' trong Truyện Kiều dùng để chỉ điều gì?",
    answers: ["Vầng trăng xa", "Bụi hồng đào", "Sóng gió dòng đời dập vùi", "Cồn cát cao"],
    correct: 2
  },
  {
    q: "Bút pháp nghệ thuật chủ đạo khắc họa nỗi buồn Kiều ở lầu Ngưng Bích?",
    answers: ["Ước lệ tượng trưng", "Tả cảnh ngụ tình", "Tương phỏng đối lập", "Tả thực chân dung"],
    correct: 1
  },
  {
    q: "Biện pháp tu từ nào nổi trội nhất trong câu 'Súng bên súng, đầu bên đầu'?",
    answers: ["So sánh & Hoán dụ", "Ẩn dụ & Nhân hóa", "Điệp ngữ & Điệp cấu trúc", "Đảo ngữ độc đáo"],
    correct: 2
  }
];
