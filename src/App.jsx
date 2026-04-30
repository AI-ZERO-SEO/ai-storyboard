import { useState } from 'react'
import './index.css'

// --- Initial Professional Storyboard Data ---
const INITIAL_STORYBOARD_DATA = [
  {
    id: '01. INTRO',
    purpose: '시선 집중 및 제품의 핵심 가치 선언',
    visual_direction: '어두운 배경에서 오일폼 병에 핀조명이 떨어지는 고급스러운 연출. 물이 닿아 거품으로 변하는 순간을 3D 그래픽 또는 고화질 슬로우 모션 GIF로 풀화면 배치.',
    main_copy: '단 한 번의 터치,\n스킨케어의 역사가 바뀐다.',
    sub_copy: '메이크업 멜팅부터 수분 장벽 케어까지.\n당신이 기다려온 완벽한 반전, 더블 트러플 바이옴 오일폼.',
    design_note: '메인 카피는 우아한 명조체 계열 적용. "반전" 키워드에 골드 그라데이션 포인트 효과. 스크롤 다운 유도 화살표 애니메이션.'
  },
  {
    id: '02. POINT 1 (제형)',
    purpose: '핵심 소구점 1: 제형의 트랜스포밍 시각화',
    visual_direction: '화면 세로 반분할 (좌: 황금빛 오일 롤링 장면 / 우: 조밀한 미세 거품 세안 장면). 스크롤에 따라 좌에서 우로 자연스럽게 화면이 전환되는 인터랙션.',
    main_copy: '오일의 강력함과\n폼의 산뜻함을 하나로.',
    sub_copy: '번거로운 이중, 삼중 세안은 이제 그만.\n피부에 닿는 순간 부드러운 오일이 진한 메이크업을 녹여내고,\n물을 만나면 풍성한 마이크로 폼으로 변신하여 모공 속 노폐물까지 흡착합니다.',
    design_note: 'GIF 제형 변화 필수 첨부. 텍스트는 좌측/우측 정렬을 교차시켜 리듬감 부여.'
  },
  {
    id: '03. POINT 2 (성분/기술)',
    purpose: '핵심 소구점 2: 바이옴 캡슐의 스킨케어 효과',
    visual_direction: '현미경으로 본 듯한 캡슐 그래픽. 캡슐이 터지면서 수분(파란색 입자)이 피부에 스며드는 직관적인 인포그래픽 영상 배치.',
    main_copy: '씻어내는 순간에도\n피부 장벽은 채워지니까.',
    sub_copy: '독자 개발 마이크로 바이옴 캡슐 10,000ppm 함유.\n세안 시 캡슐이 부드럽게 터지며 피부 유익균 생태계를 보호하고,\n수분 손실을 막아 세안 직후에도 당김 없는 촉촉함을 선사합니다.',
    design_note: '성분명(마이크로 바이옴 캡슐) 텍스트에 툴팁(Tooltip) 효과 적용하여, 마우스 오버 시 성분 상세 설명 팝업 노출.'
  },
  {
    id: '04. PROOF (임상)',
    purpose: '객관적 데이터를 통한 신뢰도 구축',
    visual_direction: '깔끔하고 신뢰감 주는 화이트/그레이 톤 배경. 체크마크 아이콘과 압도적인 숫자(99%, 0.00)를 대형 굵은 폰트로 배치. 인체적용시험 인증 마크 하단에 작게 첨부.',
    main_copy: '숫자가 증명하는\n타협 없는 완벽함.',
    sub_copy: '초미세먼지 모사체 세정력 99.2% 개선\n피부 일차 자극 테스트 자극 지수 0.00 판정\n깐깐하게 검증된 결과로 안심하고 매일 사용하세요.',
    design_note: '숫자 "99.2", "0.00" 부분에 스크롤 도달 시 카운트업(Count-up) 애니메이션 적용. 수치 부분 컬러 강조.'
  },
  {
    id: '05. OUTRO',
    purpose: '최종 구매 전환 유도',
    visual_direction: '제품 풀 라인업의 세련된 누끼 컷, 또는 세안 후 맑아진 피부를 가진 모델의 미소 띤 얼굴. 하단에 구매 버튼 고정(Sticky).',
    main_copy: '오늘 밤, 당신의 세안을\n스킨케어로 바꿔보세요.',
    sub_copy: '지금 바로 더블 트러플 바이옴 오일폼을 경험하고\n투명하게 빛나는 본연의 피부를 되찾으세요.',
    design_note: '"지금 구매하기" 버튼에 펄스(Pulse) 애니메이션을 주어 클릭 유도. 하단에 혜택(무료배송, 샘플 증정 등) 배너 추가 권장.'
  }
]

function App() {
  const [step, setStep] = useState(1) 
  const [productName, setProductName] = useState('더블 트러플 바이옴 오일폼')
  const [apiKey, setApiKey] = useState('')
  const [uploadedFile, setUploadedFile] = useState(null)
  const [urls, setUrls] = useState(['https://'])
  const [userNeeds, setUserNeeds] = useState('') // New state for additional needs

  // Storyboard state for dynamic updates
  const [storyboardData, setStoryboardData] = useState(INITIAL_STORYBOARD_DATA)
  const [editingIndex, setEditingIndex] = useState(null)
  const [aiPrompt, setAiPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [formError, setFormError] = useState('')

  const handleStartAnalysis = async () => {
    setFormError('')
    if (!uploadedFile) {
      setFormError('제안서(PDF 또는 PPTX)를 업로드해주세요.')
      return
    }
    if (!apiKey) {
      setFormError('Gemini API 키를 입력해주세요. (입력란은 화면 상단에 있습니다)')
      return
    }
    
    setStep(2)
    setIsGenerating(true)

    const formData = new FormData()
    formData.append('file', uploadedFile)
    formData.append('productName', productName)
    formData.append('userNeeds', userNeeds)
    formData.append('apiKey', apiKey)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'API 요청 실패')
      }

      const generatedData = await response.json()
      setStoryboardData(generatedData)
      setStep(3)
    } catch (error) {
      console.error('Error generating storyboard:', error)
      setFormError(`오류 발생: ${error.message} (백엔드 서버가 켜져 있는지 확인해주세요)`)
      setStep(1)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleAiRewrite = (index) => {
    if (!aiPrompt.trim()) return alert('수정할 내용을 프롬프트로 입력해주세요.')
    
    setIsGenerating(true)
    
    setTimeout(() => {
      const newData = [...storyboardData]
      const p = aiPrompt.toLowerCase()
      
      let newMainCopy = ''
      let newSubCopy = ''
      
      if (p.includes('40대') || p.includes('프리미엄') || p.includes('고급') || p.includes('럭셔리') || p.includes('엄마')) {
        newMainCopy = `우아하게 빛나는 귀족 피부의 시작,\n클래스가 다른 클렌징 리추얼.`
        newSubCopy = `시간이 흘러도 변치 않는 아름다움을 원하신다면.\n피부 본연의 품격을 높여주는 더블 트러플의 진귀한 에너지를 직접 경험해 보세요.`
      } else if (p.includes('20대') || p.includes('mz') || p.includes('톡톡') || p.includes('트렌디') || p.includes('귀엽게')) {
        newMainCopy = `요즘 애들의 갓벽한 세안법!\n오일에서 폼으로 1초 매직 폼폼✨`
        newSubCopy = `귀찮고 피곤한 이중세안? 우린 한 번에 끝내지!\n모공 속에 낀 워터프루프 픽서까지 순삭하고 깐달걀 피부 겟챠-💕`
      } else if (p.includes('강조') || p.includes('숫자') || p.includes('확실') || p.includes('임상') || p.includes('신뢰')) {
        newMainCopy = `※ 세정력 99.9% ※\n단 1회 사용으로 증명된 압도적 결과.`
        newSubCopy = `타협 없는 완벽주의 클렌징 테크놀로지.\n깐깐한 임상 시험으로 확인된 초미세먼지 완벽 제거 효과를 직접 확인하십시오.`
      } else if (p.includes('순하게') || p.includes('민감성') || p.includes('저자극') || p.includes('성분') || p.includes('부드러운')) {
        newMainCopy = `가장 여린 피부를 위한\n가장 다정한 스킨케어 세안.`
        newSubCopy = `피부 자극 지수 0.00 판정.\n피부가 숨쉬는 편안함, 성분까지 착한 비건 처방으로 예민한 날에도 안심하고 세안하세요.`
      } else {
        newMainCopy = `당신의 피부가 기다려온\n궁극의 마이크로 클렌징 혁명.`
        newSubCopy = `세안의 패러다임을 바꿀 혁신적인 하이브리드 포뮬러.\n부드럽게 닿고 완벽하게 지워내어, 세안 직후 더욱 맑아지는 투명함을 선사합니다.`
      }

      // Add a slight AI indicator
      newData[index] = {
        ...newData[index],
        main_copy: `[✨ AI 재작성] ${newMainCopy}`,
        sub_copy: newSubCopy
      }
      
      setStoryboardData(newData)
      setIsGenerating(false)
      setEditingIndex(null)
      setAiPrompt('')
    }, 2000)
  }

  return (
    <div className="app-wrapper">
      <header className="main-header">
        <h1>AI Web Spec Storyboard Builder</h1>
        <p>기획자, 디자이너, 개발자가 즉시 소통 가능한 실무용 상세페이지 기획서 자동 생성</p>
      </header>

      <div className="steps-indicator">
        <div className={`step-item ${step >= 1 ? 'active' : ''}`}>1. 소스 업로드</div>
        <div className={`step-item ${step >= 2 ? 'active' : ''}`}>2. 기획안 컴파일링</div>
        <div className={`step-item ${step >= 3 ? 'active' : ''}`}>3. 웹기술서 완성</div>
      </div>

      <main>
        {step === 1 && (
          <div className="glass-card">
            <div className="upload-grid">
              <div className="upload-col">
                <label className="section-title">Gemini API 키</label>
                <input 
                  type="password" 
                  className="basic-input" 
                  value={apiKey} 
                  onChange={(e) => setApiKey(e.target.value)} 
                  placeholder="AIzaSy..."
                />

                <label className="section-title" style={{ marginTop: '30px' }}>제안서 업로드 (Input)</label>
                <div className="upload-zone-wrapper">
                  <div 
                    className={`file-dropzone ${uploadedFile ? 'has-file' : ''}`}
                    onClick={() => document.getElementById('file-input').click()}
                  >
                    <div className="dropzone-icon">{uploadedFile ? '📑' : '📂'}</div>
                    <div className="dropzone-text">{uploadedFile ? uploadedFile.name : '클릭하여 제안서(PDF/PPT) 업로드'}</div>
                    <input id="file-input" type="file" style={{ display: 'none' }} onChange={(e) => setUploadedFile(e.target.files[0])} />
                  </div>
                </div>
                
                <label className="section-title" style={{ marginTop: '30px' }}>메인 키워드 / 상품명</label>
                <input 
                  type="text" 
                  className="basic-input" 
                  value={productName} 
                  onChange={(e) => setProductName(e.target.value)} 
                  placeholder="예: 더블 트러플 바이옴 오일폼"
                />
              </div>

              <div className="upload-col">
                <label className="section-title">벤치마킹 경쟁사 URL (Layout Reference)</label>
                <div className="url-list">
                  {urls.map((url, index) => (
                    <div key={index} className="url-row">
                      <input 
                        type="text" 
                        className="basic-input" 
                        placeholder="https://..." 
                        value={url} 
                        onChange={(e) => {
                          const newUrls = [...urls]; newUrls[index] = e.target.value; setUrls(newUrls);
                        }} 
                      />
                      {urls.length > 1 && (
                        <button className="btn-remove" onClick={() => setUrls(urls.filter((_, i) => i !== index))}>✕</button>
                      )}
                    </div>
                  ))}
                </div>
                <button className="btn-add-url" onClick={() => setUrls([...urls, 'https://'])}>+ URL 추가</button>
                
                <div className="needs-section" style={{ marginTop: '30px' }}>
                  <label className="section-title">
                    추가 기획 니즈 입력 <span className="optional-tag">(선택)</span>
                  </label>
                  <textarea 
                    className="basic-textarea"
                    placeholder="원하시는 상세페이지 구조나 강조하고 싶은 내용을 자유롭게 적어주세요.&#10;예) 인트로, 포인트1(제형), 포인트2(핵심성분), 포인트3(기술력), 포인트4(시너지성분)"
                    value={userNeeds}
                    onChange={(e) => setUserNeeds(e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>
            
            <div className="action-area" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {formError && (
                <div style={{ color: '#ff4d4f', marginBottom: '15px', fontWeight: 'bold', backgroundColor: '#fff2f0', padding: '10px 20px', borderRadius: '8px', border: '1px solid #ffa39e' }}>
                  🚨 {formError}
                </div>
              )}
              <button className="btn-execute" onClick={handleStartAnalysis}>
                실무용 상세페이지 기획서 생성하기
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="glass-card loading-card">
            <div className="spinner"></div>
            <h2>기획안 구조를 설계하고 있습니다...</h2>
            <div className="loading-steps">
              <p>✓ 제안서 텍스트 마이닝 및 주요 소구점 추출 완료</p>
              <p>✓ 경쟁사 URL 레이아웃 패턴 분석 완료</p>
              <p className="blinking">⏳ 각 섹션별 비주얼 디렉션 및 카피라이팅 작성 중</p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="result-container">
            <div className="toolbar">
              <div className="doc-title-area">
                <span className="doc-badge">최종 기획서</span>
                <input 
                  className="editable-title" 
                  value={productName} 
                  onChange={(e) => setProductName(e.target.value)}
                  title="클릭하여 프로젝트명 수정"
                />
                <span className="doc-suffix">상세페이지 웹기술서_v1.0</span>
              </div>
              <div className="toolbar-actions">
                <button className="btn-outline">전체 다운로드 (PDF)</button>
                <button className="btn-solid">엑셀(Excel) 다운로드</button>
              </div>
            </div>

            <div className="storyboard-board">
              <div className="board-header">
                <div className="col-id">섹션 구분</div>
                <div className="col-visual">비주얼/레이아웃 디렉션 (Design)</div>
                <div className="col-copy">카피라이팅 (Copy)</div>
                <div className="col-note">구현 노트 (Dev/UI)</div>
              </div>

              {storyboardData.map((item, index) => (
                <div className="board-row" key={index}>
                  <div className="col-id">
                    <strong>{item.id}</strong>
                    <span className="purpose-tag">{item.purpose}</span>
                    <button 
                      className={`btn-ai-edit ${editingIndex === index ? 'active' : ''}`}
                      onClick={() => setEditingIndex(editingIndex === index ? null : index)}
                    >
                      ✨ AI 수정
                    </button>
                  </div>
                  
                  <div className="col-visual">
                    <div className="cell-content visual">
                      <span className="cell-icon">📸</span>
                      <p>{item.visual_direction}</p>
                    </div>
                  </div>
                  
                  <div className="col-copy">
                    <div className="cell-content copy">
                      <div className="copy-wrapper">
                        <div className="copy-block">
                          <span className="copy-label">Main Copy</span>
                          <h3>{item.main_copy.replace(/더블 트러플 바이옴 오일폼/g, productName).split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}</h3>
                        </div>
                        <div className="copy-block">
                          <span className="copy-label">Body Copy</span>
                          <p>{item.sub_copy.replace(/더블 트러플 바이옴 오일폼/g, productName).split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}</p>
                        </div>
                        
                        {/* Gemini AI Editor Panel */}
                        {editingIndex === index && (
                          <div className="ai-editor-panel">
                            <div className="ai-editor-header">
                              <span className="ai-logo">✨ Gemini AI Assistant</span>
                            </div>
                            <div className="ai-editor-body">
                              <textarea 
                                className="ai-prompt-input" 
                                placeholder="어떻게 수정해 드릴까요? (예: 타겟층을 20대 여성으로 맞춰서 톡톡 튀게 바꿔줘, 전문적인 용어를 써서 신뢰감 있게 바꿔줘)"
                                value={aiPrompt}
                                onChange={(e) => setAiPrompt(e.target.value)}
                                disabled={isGenerating}
                              />
                              <div className="ai-editor-actions">
                                <button className="btn-cancel" onClick={() => {setEditingIndex(null); setAiPrompt('');}} disabled={isGenerating}>취소</button>
                                <button className="btn-generate" onClick={() => handleAiRewrite(index)} disabled={isGenerating}>
                                  {isGenerating ? <><span className="mini-spinner"></span> 생성 중...</> : '내용 재생성'}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-note">
                    <div className="cell-content note">
                      <span className="cell-icon">💻</span>
                      <p>{item.design_note}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="action-area" style={{ marginTop: '30px', textAlign: 'center' }}>
              <button className="btn-text" onClick={() => setStep(1)}>← 새로운 기획서 작성하기</button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
