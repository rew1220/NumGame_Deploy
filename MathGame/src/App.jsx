import React, { useState } from 'react';
import MathGame from './MathGame';

function App() {
  // --- 상태 관리 ---
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // --- 스타일 정의 ---
  const navStyle = {
    backgroundColor: '#2c3e50',
    color: '#ffffff',
    zIndex: 9999,
    minHeight: '80px',
    maxHeight: '100px', // camelCase 수정됨
    padding: '1rem',
    width: '100%',
    position: 'fixed',
    top: 0,
    left: 0
  };

  const headerStyle = {
    backgroundColor: '#2b79a6',
    color: 'white',
    paddingTop: '250px',
    paddingBottom: '250px'
  };

  const sectionStyle = {
    padding: '120px 0'
  };

  return (
    // 폰트 적용: 영문(Montserrat) 우선, 없으면 한글(Black Han Sans) 적용
    <div id="page-top" style={{ fontFamily: "'Montserrat', 'Black Han Sans', sans-serif" }}>
      
      {/* 폰트 로딩을 위한 스타일 태그 추가 (Montserrat + Black Han Sans) */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Montserrat:wght@400;700&display=swap');
        `}
      </style>

      {/* Navigation */}
      <nav className="navbar navbar-expand-lg text-uppercase" id="mainNav" style={navStyle}>
        <div className="container flex flex-wrap justify-between items-center w-full px-4">
          <a className="navbar-brand text-xl text-white no-underline" href="#page-top" style={{ fontSize: '1.5rem' }}>
            + - * / 사칙연산게임
          </a>
          
          {/* 모바일 토글 버튼 */}
          <button 
            className="navbar-toggler text-white rounded bg-[#2b79a6] p-2 lg:hidden" 
            type="button" 
            onClick={toggleMenu}
            aria-label="Toggle navigation"
          >
            Menu <i className="fas fa-bars"></i>
          </button>

          {/* 메뉴 목록 영역 */}
          <div 
            className={`w-full lg:w-auto lg:flex lg:justify-end ${isMenuOpen ? 'block' : 'hidden'}`} 
            id="navbarResponsive"
          >
            <ul className="navbar-nav ms-auto flex flex-col gap-4 list-none m-0 p-4 lg:p-0 lg:flex-row lg:gap-0 bg-[#2c3e50] lg:bg-transparent w-full lg:w-auto">
              <li className="nav-item mx-0 mx-lg-1">
                <a 
                  className="nav-link py-3 px-0 px-lg-3 rounded text-white hover:text-[#2b79a6] no-underline block" 
                  href="#HOME"
                  onClick={() => setIsMenuOpen(false)}
                >
                  HOME
                </a>
              </li>
              <li className="nav-item mx-0 mx-lg-1">
                <a 
                  className="nav-link py-3 px-0 px-lg-3 rounded text-white hover:text-[#2b79a6] no-underline block" 
                  href="#about"
                  onClick={() => setIsMenuOpen(false)}
                >
                  ABOUT
                </a>
              </li>
              <li className="nav-item mx-0 mx-lg-1">
                <a 
                  className="nav-link py-3 px-0 px-lg-3 rounded text-white hover:text-[#2b79a6] no-underline block" 
                  href="#HTP"
                  onClick={() => setIsMenuOpen(false)}
                >
                  HOW TO PLAY
                </a>
              </li>
              <li className="nav-item mx-0 mx-lg-1">
                <a 
                  className="nav-link py-3 px-0 px-lg-3 rounded text-white hover:text-[#2b79a6] no-underline block" 
                  href="#contact"
                  onClick={() => setIsMenuOpen(false)}
                >
                  PLAY
                </a>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Masthead (HOME) */}
      <section className="page-section portfolio text-center" id="HOME" style={headerStyle}>
        <div className="container flex flex-col items-center">
          <h1 className="masthead-heading text-uppercase mb-0 text-5xl">+ - * / 사칙연산게임</h1>
          <div className="divider-custom divider-light my-4 flex items-center justify-center gap-3">
            <div className="w-16 h-1 bg-white rounded"></div>
            <div className="text-white"><i className="fas fa-star text-2xl"></i></div>
            <div className="w-16 h-1 bg-white rounded"></div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="page-section bg-[#2b79a6] text-white mb-0" id="about" style={{...sectionStyle, backgroundColor: '#2b79a6'}}>
        <div className="container">
          <h2 className="page-section-heading text-center text-uppercase text-white text-4xl mb-8">ABOUT</h2>
          <div className="row flex flex-wrap justify-center gap-8 text-xl">
            <div className="col-lg-4 ms-auto max-w-md"><p className="lead">간단한 사칙연산 문제를 풀며 머리를 식혀보세요!</p></div>
            <div className="col-lg-4 me-auto max-w-md"><p className="lead">아주 쉬운 덧셈, 뺄셈 문제부터 복잡한 혼합연산 문제까지!</p></div>
          </div>
        </div>
      </section>

      {/* How To Play Section */}
      <section className="page-section bg-[#2c3e50] text-white mb-0" id="HTP" style={{...sectionStyle, backgroundColor: '#2c3e50'}}>
        <div className="container">
          <h2 className="page-section-heading text-center text-uppercase text-white text-4xl mb-8">HOW TO PLAY</h2>
          <div className="row flex flex-wrap justify-center gap-8 text-xl">
            <div className="col-lg-4 ms-auto max-w-md"><p className="lead">화면에 나오는 문제를 보고 마우스로 정답을 작성해주시면 됩니다.</p></div>
            <div className="col-lg-4 me-auto max-w-md"><p className="lead">아! 예쁘게 써야 해요! AI도 못 알아보면 안되니까요!</p></div>
          </div>
        </div>
      </section>

      {/* Play Section */}
      <section className="page-section" id="contact" style={sectionStyle}>
        <div className="container">
          <h2 className="page-section-heading text-center text-uppercase text-secondary mb-8 text-4xl text-slate-700">PLAY</h2>
          
          <div className="row justify-content-center flex justify-center">
            <div className="col-lg-8 w-full max-w-3xl">
              <div className="rounded-3 overflow-hidden shadow-lg border border-gray-200">
                <MathGame />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="footer text-center bg-[#2c3e50] text-white py-12">
        <div className="container">
          <div className="row flex flex-wrap justify-center gap-8">
            <div className="col-lg-4 mb-5 mb-lg-0 w-full md:w-1/3">
              <h4 className="text-uppercase mb-4 text-xl">Location</h4>
              <p className="lead mb-0">
                Seoul, Korea
              </p>
            </div>
            <div className="col-lg-4 mb-5 mb-lg-0 w-full md:w-1/3">
              <h4 className="text-uppercase mb-4 text-xl">Around the Web</h4>
              <div className="flex justify-center gap-2">
                <a className="btn btn-outline-light btn-social mx-1 border border-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-white hover:text-[#2c3e50]" href="#!"><i className="fab fa-fw fa-facebook-f"></i></a>
                <a className="btn btn-outline-light btn-social mx-1 border border-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-white hover:text-[#2c3e50]" href="#!"><i className="fab fa-fw fa-twitter"></i></a>
              </div>
            </div>
            <div className="col-lg-4 w-full md:w-1/3">
              <h4 className="text-uppercase mb-4 text-xl">About This Game</h4>
              <p className="lead mb-0">
                AI powered handwriting recognition math game.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Copyright */}
      <div className="copyright py-4 text-center text-white bg-[#1a252f]">
        <div className="container"><small>Copyright &copy; Your Website 2024</small></div>
      </div>
    </div>
  );
}

export default App;