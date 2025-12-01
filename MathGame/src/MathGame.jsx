import React, { useState, useRef, useEffect } from 'react';
import { RefreshCw, Check, Eraser, Loader2 } from 'lucide-react';

const MathGame = () => {
  // --- 상태 관리 ---
  const [problem, setProblem] = useState({ str: '', answer: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState({ type: '', msg: '' });
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  // --- Refs ---
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const timerRef = useRef(null);

  // --- API 키 (런타임 주입) ---
  const apiKey = "YOUR_GOOGLE_API_KEY_HERE"; 

  // --- 초기화 ---
  useEffect(() => {
    generateProblem();
    initCanvas();
    
    // 리사이즈 대응
    window.addEventListener('resize', initCanvas);
    return () => window.removeEventListener('resize', initCanvas);
  }, []);

  // --- 캔버스 설정 ---
  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth;
    canvas.height = 300; // 고정 높이

    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'black';
    // 인식률 향상을 위해 선을 굵게 설정
    ctx.lineWidth = 12; 
    contextRef.current = ctx;
  };

  // --- 문제 생성 로직 ---
  const generateProblem = () => {
    const ops = ['+', '-', '*', '/'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let n1, n2, ans;

    if (op === '/') {
      // 나눗셈은 정수로 떨어지게 생성 (n2 * ans = n1)
      n2 = Math.floor(Math.random() * 9) + 2; // 2~10
      ans = Math.floor(Math.random() * 9) + 1; // 1~9
      n1 = n2 * ans;
    } else if (op === '*') {
      n1 = Math.floor(Math.random() * 9) + 1; // 1단위 곱셈으로 난이도 조절
      n2 = Math.floor(Math.random() * 9) + 1;
      ans = n1 * n2;
    } else {
      // 덧셈, 뺄셈
      n1 = Math.floor(Math.random() * 50) + 1;
      n2 = Math.floor(Math.random() * 50) + 1;
      if (op === '-' && n1 < n2) [n1, n2] = [n2, n1];
      ans = op === '+' ? n1 + n2 : n1 - n2;
    }

    setProblem({ str: `${n1} ${op} ${n2} =`, answer: ans });
    setUserAnswer('');
    setFeedback({ type: '', msg: '' });
    clearCanvas();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas && contextRef.current) {
      contextRef.current.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const resetInput = () => {
    setUserAnswer('');
    clearCanvas();
    setFeedback({ type: 'info', msg: '입력이 초기화되었습니다.' });
    setTimeout(() => setFeedback({ type: '', msg: '' }), 1000);
  };

  // --- 그리기 핸들러 ---
  const startDrawing = ({ nativeEvent }) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const { offsetX, offsetY } = getCoordinates(nativeEvent);
    contextRef.current.beginPath();
    contextRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = ({ nativeEvent }) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = getCoordinates(nativeEvent);
    contextRef.current.lineTo(offsetX, offsetY);
    contextRef.current.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    contextRef.current.closePath();
    setIsDrawing(false);

    // 1초 뒤 인식 시작
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      recognizeHandwriting();
    }, 1000);
  };

  // 터치/마우스 좌표 통합
  const getCoordinates = (nativeEvent) => {
    if (nativeEvent instanceof MouseEvent) {
      return { offsetX: nativeEvent.offsetX, offsetY: nativeEvent.offsetY };
    } else {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const touch = nativeEvent.touches[0] || nativeEvent.changedTouches[0];
      return {
        offsetX: touch.clientX - rect.left,
        offsetY: touch.clientY - rect.top,
      };
    }
  };

  // --- AI 이미지 전처리 (흰색 배경 입히기) ---
  const getCanvasImageWithBackground = () => {
    const canvas = canvasRef.current;
    const w = canvas.width;
    const h = canvas.height;

    // 임시 캔버스 생성
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = w;
    tempCanvas.height = h;
    const tCtx = tempCanvas.getContext('2d');

    // 1. 흰색 배경 채우기
    tCtx.fillStyle = '#FFFFFF';
    tCtx.fillRect(0, 0, w, h);

    // 2. 원본 그림 복사
    tCtx.drawImage(canvas, 0, 0);

    // 3. Base64 추출 (JPEG가 글씨 인식에 더 유리할 수 있음)
    return tempCanvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  };

  // --- AI 손글씨 인식 (Gemini API) ---
  const recognizeHandwriting = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 빈 캔버스 체크
    const blankCheckCanvas = document.createElement('canvas');
    blankCheckCanvas.width = canvas.width;
    blankCheckCanvas.height = canvas.height;
    if (canvas.toDataURL() === blankCheckCanvas.toDataURL()) return;

    setIsRecognizing(true);
    
    // 흰색 배경이 입혀진 이미지 데이터 가져오기
    const imageData = getCanvasImageWithBackground();

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: "Look at this image of handwritten numbers. Return ONLY the digits shown in the image as a single number string (e.g. '25'). Ignore any noise. If it's empty, return nothing." },
                  { inlineData: { mimeType: 'image/jpeg', data: imageData } },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      // 숫자만 추출 (공백 제거)
      const digits = text.replace(/[^0-9]/g, '');
      
      if (digits) {
        setUserAnswer(digits);
      }
    } catch (error) {
      console.error("AI Recognition Error:", error);
      setFeedback({ type: 'error', msg: '인식 오류. 다시 써주세요.' });
    } finally {
      setIsRecognizing(false);
    }
  };

  // --- 정답 제출 ---
  const submitAnswer = () => {
    const val = parseInt(userAnswer, 10);
    
    if (isNaN(val)) {
      setFeedback({ type: 'error', msg: '숫자를 먼저 입력해주세요.' });
      return;
    }

    if (val === problem.answer) {
      setFeedback({ type: 'success', msg: '정답입니다! 훌륭해요.' });
      setTimeout(generateProblem, 1500);
    } else {
      setFeedback({ type: 'error', msg: `오답입니다. (입력: ${val})` });
      setTimeout(() => {
        setFeedback({ type: '', msg: '' });
        resetInput();
      }, 1500);
    }
  };

  // --- 스타일 결정 로직 (수정됨: 충돌 방지) ---
  const getBoxStyles = () => {
    const base = "relative min-w-[100px] h-[70px] border-b-4 text-5xl font-mono font-bold flex items-center justify-center transition-all duration-300";
    
    if (feedback.type === 'success') {
      return `${base} border-green-500 text-green-600 bg-green-50`;
    } else if (feedback.type === 'error') {
      return `${base} border-red-500 text-red-600 bg-red-50`;
    } else {
      return `${base} border-slate-300 text-indigo-600 bg-slate-50`;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans select-none">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        
        {/* 헤더 */}
        <div className="bg-indigo-600 p-5 text-white flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">AI 손글씨 사칙연산</h1>
            <p className="text-xs opacity-80 mt-1">숫자를 크고 정확하게 써주세요</p>
          </div>
          <button 
            onClick={generateProblem}
            className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition"
            title="문제 건너뛰기"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {/* 문제 및 정답 표시 영역 */}
        <div className="p-8 flex flex-col items-center justify-center space-y-6 bg-white">
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <span className="text-5xl font-mono font-bold text-slate-800 tracking-wider">
              {problem.str}
            </span>
            
            {/* 정답 칸 (수정된 스타일 적용) */}
            <div className={getBoxStyles()}>
              {isRecognizing ? (
                <Loader2 className="animate-spin h-8 w-8 text-slate-400" />
              ) : (
                userAnswer || <span className="text-slate-300 text-3xl">?</span>
              )}
            </div>
          </div>
          
          {/* 피드백 메시지 */}
          <div className={`h-6 text-sm font-bold transition-all text-center
            ${feedback.type === 'success' ? 'text-green-600' : ''}
            ${feedback.type === 'error' ? 'text-red-500' : 'text-slate-400'}
          `}>
            {feedback.msg || (isRecognizing ? "AI가 숫자를 읽고 있습니다..." : "정답을 쓰고 1초 기다리세요")}
          </div>
        </div>

        {/* 캔버스 영역 */}
        <div className="relative w-full h-[320px] bg-slate-100 border-y border-slate-200 cursor-crosshair group">
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="block w-full h-full touch-none"
          />
          {/* 가이드 라인 (시각적 도움) */}
          <div className="absolute inset-0 pointer-events-none opacity-10 flex items-center justify-center">
             <div className="w-[90%] h-[1px] bg-black"></div>
          </div>
          <div className="absolute top-3 right-3 text-xs text-slate-400 bg-white/80 px-2 py-1 rounded backdrop-blur-sm pointer-events-none">
            입력 영역
          </div>
        </div>

        {/* 버튼 영역 */}
        <div className="p-5 bg-slate-50 grid grid-cols-2 gap-4">
          <button
            onClick={resetInput}
            className="flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-700 py-4 rounded-xl hover:bg-slate-100 hover:border-slate-400 active:scale-95 transition-all shadow-sm font-bold text-lg"
          >
            <Eraser size={22} />
            지우기
          </button>
          
          <button
            onClick={submitAnswer}
            disabled={!userAnswer}
            className={`flex items-center justify-center gap-2 py-4 rounded-xl shadow-md font-bold text-lg transition-all active:scale-95
              ${userAnswer 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200' 
                : 'bg-slate-300 text-slate-500 cursor-not-allowed'}
            `}
          >
            <Check size={22} />
            정답 제출
          </button>
        </div>
      </div>
    </div>
  );
};

export default MathGame;