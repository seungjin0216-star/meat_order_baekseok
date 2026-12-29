// ══════════════════════════════════════════════════════════════════
//  🔴 이 파일은 「백석 발주 GAS」 것입니다
//
//     배포 주소     AKfycbw97e3t…
//     구분하는 법   왼쪽 함수 목록에  cartAdd · sendCartDue · cartSend  가 보이면 맞습니다
//     ⚠️ 헷갈리기 쉬운 곳   마감체크리스트 GAS (AKfycbxeauYy…) — 거기엔 saveCash 가 있습니다
//
//  ⚠️ 2026-09-29 — 발주 코드를 마감체크리스트 GAS 에 붙여넣어
//     마감체크리스트가 통째로 멈춘 일이 있었습니다.
//     편집기 안에서는 두 프로젝트 모두 파일 이름이 Code.gs 라 구분이 안 됩니다.
//     ⚠️ 붙여넣기 전에 왼쪽 함수 목록부터 확인하십시오.
// ══════════════════════════════════════════════════════════════════

// ============================================================
//  장수한우곱창 백석점 — Google Apps Script
//  파일명: 백석_코드.gs  |  v2.2
//
//  ⚠️ 이것은 백업본입니다. 실제 동작하는 코드는 Apps Script 편집기 안에 있습니다.
//     script.google.com → 「고기주문_백석」 프로젝트
//     여기를 고쳐도 실제 동작은 바뀌지 않습니다. 편집기에 붙여넣어야 적용됩니다.
//
//  🔑 SOLAPI_API_KEY / SOLAPI_API_SECRET 는 일부러 비워두었습니다.
//     이 파일은 깃허브에 올라갈 수 있으므로 실제 키를 절대 적지 마세요.
//     실제 값은 Apps Script 편집기 안에만 존재합니다.
//
//  [v2.2 변경사항] (2026-08-22)
//    ⚠️ 2026-08-18 사고 — 월요일 장사 마감이 늦어져 화요일 00:35 에 발주를 넣었더니
//       그 자리에서 업체로 문자가 나가버렸다. 화요일 저녁에 나갔어야 했다.
//
//    - 「영업일」 개념 추가. 새벽 8시 이전은 전날 영업분으로 본다.
//      가게가 자정을 넘겨 영업하는데 코드는 자정에 날을 바꿔서 생긴 틈이었다.
//      화면(food.html)도 날짜만 영업일로 보고 시각은 실제 시계를 써서 같은 문제가 있었다.
//    - 식자재 지연 여부를 서버가 직접 판단. 화면이 보내는 값은 참고만 한다.
//      (브라우저에 옛 화면이 캐시돼 있으면 틀린 값이 오기 때문)
//    - 휴무 판정을 셋으로 분리 — 우리 가게 / 고기 업체 / 식자재 업체
//        우리 가게    화요일만. 공휴일에도 영업
//        고기 업체    화요일 + 공휴일 전부 휴무
//        식자재 업체   공휴일에도 일함
//      예전엔 하나로 묶여 있어서 공휴일 전날 발주가 이유 없이 밀렸다.
//    - 예약 시각이 이미 지난 경우(예: 화요일 21시 발주) 즉시 발송으로 전환
//
//  [v2.1 변경사항] (2026-07-17)
//    - 화요일 고정휴무 + 공휴일(정적 리스트)일 때 고기 발주 자동 지연발송을
//      일반화. 예전에는 월요일에만 이 처리가 되어 있어서, 화요일이 아닌
//      다른 휴무일(공휴일 등) 전날 주문은 그냥 평소처럼 나가버렸음.
//    - HOLIDAYS_2026 정적 목록 + isClosedDay() 헬퍼 추가. 매년 12월경
//      다음 해 공휴일을 이 목록에 추가해줘야 함.
//
//  [v2.0 변경사항]
//    - 식자재 발주 기능 통합 (food_order type)
//    - 식자재 발주: Solapi SMS/LMS 발송 (업체별 문자)
//    - 식자재 월·화 발주 → 화요일 20:30 자동 발송
//    - 식자재 발주 기록 → 기존 스프레드시트에 '식자재발주' 시트 추가
//
//  [v1.1 변경사항]
//    - 월요일 발주 시 업체 문자를 화요일 20:00으로 자동 지연 발송
//    - 화요일 발주 알림 자동 skip (백석 휴무)
// ============================================================

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  🔑 키는 코드에 적지 않는다
//
//  스크립트 속성에 저장해두면 이 파일을 통째로 복사·백업해도 키가 새지 않는다.
//  코드를 다시 붙여넣어도 키는 그대로 남는다 (예전처럼 매번 다시 넣을 필요 없음).
//
//  설정 방법 (딱 한 번만):
//    Apps Script 편집기 → 왼쪽 ⚙️ 프로젝트 설정 → 맨 아래 스크립트 속성
//    → 「스크립트 속성 추가」 로 아래 두 개 등록
//        SOLAPI_API_KEY      = 솔라피 API Key
//        SOLAPI_API_SECRET   = 솔라피 API Secret
//    → 등록 후 checkSolapiKeys() 를 실행해서 확인
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const _PROPS = PropertiesService.getScriptProperties();

// ══════════════════════════════════════════════════════════
//  📞 번호는 코드 밖으로 (26-10-15 · 문서/20_보안_점검표.md 3-②)
//  사장님: 「ab 전부 진행해줘」 — 저장소가 공개라 업체·사장님 번호가 그대로 보였습니다
//  스크립트 속성 PHONES_JSON 한 칸에 전부. 처음 한 번은 아래 옛번호_ 로 채우고, 다음 판에서 옛번호_ 를 비웁니다
//  번호를 바꿀 때: Apps Script → 프로젝트 설정 → 스크립트 속성 → PHONES_JSON
// ══════════════════════════════════════════════════════════
// ⚠️ 26-10-15 2단계 — 번호는 스크립트 속성 PHONES_JSON 에만 있습니다 (1단계 @32 에서 옮김 · 코드에선 비움)
//    속성이 지워지면 문자가 안 나갑니다 → git 기록(@32 판)에서 옛번호_ 를 찾아 다시 넣을 것
const 옛번호_ = { SENDER: '', 업체: {} };
function 번호표_() {
  if (번호표_.v) return 번호표_.v;
  let v = null;
  try { v = JSON.parse(_PROPS.getProperty('PHONES_JSON') || 'null'); } catch (e) {}
  if (!v && 옛번호_.SENDER) { _PROPS.setProperty('PHONES_JSON', JSON.stringify(옛번호_)); v = 옛번호_; }
  번호표_.v = v || { 업체: {} };
  return 번호표_.v;
}

const CONFIG = {
  SOLAPI_API_KEY    : (_PROPS.getProperty('SOLAPI_API_KEY')    || '').trim(),
  SOLAPI_API_SECRET : (_PROPS.getProperty('SOLAPI_API_SECRET') || '').trim(),

  // 발송이 실패했을 때 알림을 받을 이메일 (솔라피가 막혀도 이건 나감)
  OWNER_EMAIL       : 'seungjin0216@gmail.com',

  SENDER_NUMBER     : 번호표_().SENDER || '',
  // 🔁 26-10-06 사장님: 「고기 입고 발주 문자 받는 번호 바꿔야해 … 서로 바꿔줘」
  //    전: VENDOR 끝4121 · OWNER 끝5322   → 지금 반대
  //    ⚠️ 이 둘은 고기 발주·입고 알림톡에만 씁니다. 식자재·바구니 번호(CART_ALERT_PHONE 등)는 그대로
  VENDOR_NUMBER     : 번호표_().VENDOR || '',
  OWNER_NUMBER      : 번호표_().OWNER || '',
  BAESEOK_ADMIN     : 번호표_().ADMIN || '',

  KAKAO: {
    PFID : 'KA01PF260426075804420VO8o8M5w9IQ',
    TEMPLATES: {
      ORDER_REMINDER : 'KA01TP260426075940443LF7oyhJVJnq',
      ORDER_REPORT   : 'KA01TP260426080250645hFylvbOFfd2',
      STOCK_REPORT   : 'KA01TP260426080045813YtTbrFxp0yz',
      VENDOR_ORDER   : 'KA01TP260426080129891HOhFBeJ7ijV',
    }
  },

  BAESEOK: {
    TARGET_BY_DAY : [3, 3, 3, 3, 4, 4, 4],
    MIN_ORDER : 1,
    MAX_ORDER : 2,
  },

  // ── [v2.0 추가] 식자재 발주 설정 ─────────────────────────
  FOOD: {
    SHEET_NAME     : '식자재발주',
    SMS_MAX_BYTES  : 90,
    LMS_MAX_BYTES  : 2000,
    // ══════════════════════════════════════════════════════
    //  🔴 업체 전화번호 — 여기가 진짜입니다 (2026-09-27 수정)
    //
    //  ⚠️ 그전에는 전부 'TODO' 로 사장님 번호(끝 4121)가 들어 있었습니다.
    //     화면(food.html CFG.PHONES)에만 진짜 번호가 있었고,
    //     handleFoodOrder 는 앱이 보낸 번호를 먼저 보니 괜찮았습니다.
    //     ⚠️ 그런데 바구니로 나가는 길(sendCartFor_)은 여기만 봅니다.
    //        그래서 26-09-22 바구니 v3.0 이후 발주 문자가 전부 사장님 번호로 갔습니다.
    //        업체는 아무것도 못 받았습니다. 아무도 몰랐습니다 — 또 조용한 실패입니다.
    //
    //  ⚠️ 번호를 바꿀 때는 food.html CFG.PHONES 도 같이 고치십시오.
    //     두 곳에 있는 값입니다. 앱은 화면 표시에 씁니다.
    // ══════════════════════════════════════════════════════
    PHONES: 번호표_().업체,   // 📞 26-10-15 스크립트 속성 PHONES_JSON (번호표_)
  },

  HOLIDAY_API_KEY : '',
  SPREADSHEET_ID  : '10v0LxS97dofRa_jE7U2gYzwveqrxfGirCD9B-Zuon5o',
  SHEET_ORDER     : '발주기록',
  SHEET_STOCK     : '입고기록',
  SHEET_FAIL      : '발송실패',   // 실패 이력이 쌓이는 곳
};


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⓪ 실패 알림 — 조용한 실패를 막는 핵심
//
//  왜 이메일인가
//    솔라피가 막혀서 실패한 건데 알림을 또 솔라피로 보내면 그것도 실패한다.
//    MailApp 은 구글 내장이라 솔라피 상태와 무관하게 나간다. 키도 필요 없다.
//    (구글 계정 기준 하루 100통까지 무료 — 실패 알림 용도로는 충분)
//
//  2026-08-11 사고
//    솔라피에 IP 접근 제한이 걸려 GAS(구글 서버 IP)가 차단됐다.
//    발송은 전부 실패했는데 로그에는 "발송 완료"만 찍혀서 아무도 몰랐다.
//    발주 문자가 안 나가면 고기가 안 들어온다. 반드시 알아야 한다.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function alertFailure(제목, 내용, 사유) {
  console.log('🚨 발송 실패 [' + 제목 + '] ' + 사유);

  // 이메일과 시트 기록은 서로 독립적으로 시도한다.
  // 하나가 실패해도 다른 하나는 남아야 한다.
  try {
    MailApp.sendEmail(
      CONFIG.OWNER_EMAIL,
      '🚨 [백석점] ' + 제목,
      '발송에 실패했습니다.\n' +
      '━━━━━━━━━━━━━━━━━━━━\n' +
      '내용: ' + 내용 + '\n' +
      '사유: ' + 사유 + '\n' +
      '시각: ' + formatDate(new Date()) + ' ' +
                 Utilities.formatDate(new Date(), 'Asia/Seoul', 'HH:mm') + '\n' +
      '━━━━━━━━━━━━━━━━━━━━\n\n' +
      '👉 업체에 직접 연락해서 발주하세요.\n\n' +
      '자주 나오는 원인\n' +
      ' · 허용되지 않은 IP  → 솔라피에서 IP 접근 제한 해제\n' +
      ' · 잔액 부족        → 솔라피 충전\n' +
      ' · 발신번호 미등록   → 솔라피 발신번호 등록 확인\n'
    );
  } catch (e) {
    console.log('실패 알림 메일 전송 실패: ' + e.message);
  }

  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    let sheet = ss.getSheetByName(CONFIG.SHEET_FAIL);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.SHEET_FAIL);
      sheet.appendRow(['시각', '지점', '구분', '내용', '사유', '조치완료']);
      sheet.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#fee2e2');
    }
    sheet.appendRow([
      Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'),
      '백석점', 제목, 내용, 사유, '',
    ]);
  } catch (e) {
    console.log('실패 시트 기록 실패: ' + e.message);
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  [v2.1 추가] 화요일 고정휴무 + 공휴일 판정 (정적 목록)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 한국 공휴일은 정부가 매년 미리 발표하므로, 여기 날짜만 매년 갱신하면 됨.
// (대체공휴일 포함. 2026년: 제헌절이 18년 만에 공휴일로 재지정되어 포함됨)
const HOLIDAYS_2026 = [
  '2026-01-01', // 신정
  '2026-02-16', '2026-02-17', '2026-02-18', // 설날 연휴
  '2026-03-01', // 삼일절
  '2026-03-02', // 대체공휴일(삼일절)
  '2026-05-05', // 어린이날
  '2026-05-24', // 부처님오신날
  '2026-05-25', // 대체공휴일(부처님오신날)
  '2026-06-06', // 현충일
  '2026-07-17', // 제헌절
  '2026-08-15', // 광복절
  '2026-08-17', // 대체공휴일(광복절)
  '2026-09-24', '2026-09-25', '2026-09-26', // 추석 연휴
  '2026-10-03', // 개천절
  '2026-10-05', // 대체공휴일(개천절)
  '2026-10-09', // 한글날
  '2026-12-25', // 크리스마스
  '2026-05-01', '2026-06-03', // 노동절 · 지방선거일 (26-12-22 빠져 있던 것)
  // 2027 — 월력요항 + 구글 공휴일 달력으로 맞춤 (26-12-23)
  '2027-01-01', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-03-01', '2027-05-01', '2027-05-03', '2027-05-05', '2027-05-13',
  '2027-06-06', '2027-07-17', '2027-07-19', '2027-08-15', '2027-08-16', '2027-09-14', '2027-09-15', '2027-09-16',
  '2027-10-03', '2027-10-04', '2027-10-09', '2027-10-11', '2027-12-25', '2027-12-27',
];

// ⚠️ [v2.2] "누가 쉬는 날인가" 를 셋으로 나눴습니다
//
//    예전에는 isClosedDay() 하나가 전부를 뜻해서, 공휴일이면 우리 가게도
//    쉬는 것으로 계산됐습니다. 그래서 공휴일 전날 발주가 이유 없이 밀렸습니다.
//    (2026-08-16 일요일 발주가 화요일로 밀리는 문제)
//
//    실제로는 이렇습니다.
//      우리 가게    화요일만 휴무. 공휴일에도 정상 영업
//      고기 업체    화요일 + 공휴일(빨간날) 전부 휴무 → 납품 못 받음
//      식자재 업체   공휴일에도 일함 (예외는 업체가 알아서 처리, 우리는 신경 안 씀)
//
//    셋이 다르므로 이름을 나눕니다. 하나로 묶으면 또 같은 사고가 납니다.

function isHoliday(date) {
  const key = Utilities.formatDate(date, 'Asia/Seoul', 'yyyy-MM-dd');
  return 공휴일목록_().indexOf(key) !== -1;
}

/** [v6.2 26-12-23] 사장님 「공휴일은 정말 무조건 반영하 수 있게끔」
 *  구글 한국 공휴일 달력(대체공휴일·선거일·임시공휴일이 저절로 들어옴) + 위 고정 목록 + 마지막으로 잘 받은 것을 **합침**
 *  ⚠️ 하나만 믿지 않음 — 구글엔 2027-02-06(설 전날)이 없었고, 고정 목록엔 노동절·선거일이 없었음
 *  못 받아도 나머지 둘로 돌아감 · 6시간마다 새로 받음 */
var 공휴일기억_ = null;
function 공휴일목록_() {
  if (공휴일기억_) return 공휴일기억_;
  let 받은것 = [];
  const props = PropertiesService.getScriptProperties();
  try {
    const cache = CacheService.getScriptCache(), 있던것 = cache.get('공휴일_v1');
    if (있던것) 받은것 = JSON.parse(있던것);
    else {
      const t = UrlFetchApp.fetch('https://calendar.google.com/calendar/ical/ko.south_korea%23holiday%40group.v.calendar.google.com/public/basic.ics', { muteHttpExceptions: true }).getContentText();
      const 올해 = new Date().getFullYear();
      t.split('BEGIN:VEVENT').slice(1).forEach(function (e) {
        const d = e.match(/DTSTART[^:\r\n]*:(\d{4})(\d{2})(\d{2})/);
        if (!d || !/DESCRIPTION[^:\r\n]*:공휴일/.test(e) || +d[1] < 올해 || +d[1] > 올해 + 1) return;   // 어버이날 같은 「기념일」은 뺌
        받은것.push(d[1] + '-' + d[2] + '-' + d[3]);
      });
      if (받은것.length < 10) throw new Error('공휴일이 ' + 받은것.length + '개뿐');
      cache.put('공휴일_v1', JSON.stringify(받은것), 21600);
      props.setProperty('공휴일_마지막', JSON.stringify(받은것));
    }
  } catch (err) {
    console.log('공휴일 달력 못 받음 → 마지막 것 + 고정 목록: ' + err.message);
    try { 받은것 = JSON.parse(props.getProperty('공휴일_마지막') || '[]'); } catch (e2) { 받은것 = []; }
  }
  const 모두 = {}; HOLIDAYS_2026.concat(받은것).forEach(function (d) { 모두[d] = 1; });
  공휴일기억_ = Object.keys(모두).sort();
  return 공휴일기억_;
}

// 우리 가게가 쉬는 날 — 화요일만
function isOurClosedDay(date) {
  return date.getDay() === 2;
}

// 고기 업체가 쉬는 날 — 화요일 + 공휴일. 이날은 납품을 못 받는다.
function isMeatVendorClosed(date) {
  return date.getDay() === 2 || isHoliday(date);
}

// 예전 이름. 다른 곳에서 부르고 있을 수 있어 남겨둔다 (고기 기준과 같음).
function isClosedDay(date) {
  return isMeatVendorClosed(date);
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  [v2.2] 영업일 개념 — 자정을 넘겨 발주해도 그 전날 영업분으로 본다
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//
//  ⚠️ 2026-08-18 사고
//     월요일 장사 마감이 늦어져 실제로는 화요일 00:35 에 발주를 넣으셨다.
//     코드는 "지금은 화요일이고 내일은 수요일(영업일)" 로 보고 즉시 발송해버렸다.
//     원래는 화요일 저녁에 모아서 보내야 했다.
//
//     가게는 자정을 넘겨 영업한다(라스트오더 23:30, 마감 00:00 무렵).
//     그래서 "달력상의 날"과 "장사하는 날"이 다르다. 이 함수가 그 차이를 메운다.
//
//  새벽 8시를 경계로 잡은 이유
//     마감 정리가 아무리 늦어도 새벽 8시를 넘기지는 않는다.
//     8시 이후에 넣는 발주는 그날 영업을 준비하며 넣는 것으로 본다.
//     (화면 쪽 food.html 의 getBusinessDate() 와 같은 기준이다. 어긋나면 안 된다.)
const BIZ_DAY_START_HOUR = 8;

// 지금이 어느 "영업일"인지 (새벽이면 전날)
function getBusinessDate(now) {
  const d = new Date(now);
  if (d.getHours() < BIZ_DAY_START_HOUR) d.setDate(d.getDate() - 1);
  return d;
}

// 영업일 기준으로 몇 시인지 — 새벽 0시 35분은 "전날 24시 35분" 으로 센다.
// 이걸 안 하면 "월요일인데 0시" 가 되어 시간 조건이 전부 무너진다.
function getBusinessHour(now) {
  const h = now.getHours();
  return h < BIZ_DAY_START_HOUR ? h + 24 : h;
}

// 이 발주를 화요일 저녁까지 모아뒀다가 보내야 하는가
//
//   영업일이 월요일   내일이 화요일(휴무)이라 납품을 못 받는다 → 수요일 납품용으로 모은다
//   영업일이 화요일   가게는 쉬지만 수요일 납품 발주를 넣는 날이다 → 저녁에 보낸다
//
// 화면(food.html)이 보내주는 delay_to_tuesday 값은 더 이상 믿지 않는다.
// 브라우저에 옛 화면이 캐시돼 있으면 틀린 값이 오기 때문이다. 서버가 직접 판단한다.
function shouldHoldUntilTuesday(now) {
  const bizDay = getBusinessDate(now).getDay();
  return bizDay === 1 || bizDay === 2;
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ① HTML 반환
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function doGet(e) {
  // ⚠️ 2026-09-22 — 발주 바구니를 읽어가는 길을 냈습니다.
  //    앱이 다른 주소(깃허브)에 있어서 그냥 fetch 하면 브라우저가 막습니다.
  //    그래서 <script> 로 불러가는 옛날 방식(JSONP)을 씁니다.
  const p = (e && e.parameter) || {};
  if (p.action === 'holidays') {
    const json = JSON.stringify({ ok: true, items: holidayList() });
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + json + ')')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }
  // 📞 번호가 스크립트 속성에 있나 — 번호는 보여주지 않고 개수만 (26-10-15)
  if (p.action === 'phonesok') {
    const v = 번호표_(), 속성 = !!_PROPS.getProperty('PHONES_JSON');
    return ContentService.createTextOutput(JSON.stringify({ ok: 속성, 업체수: Object.keys(v.업체 || {}).length,
      빈칸: ['SENDER', 'VENDOR', 'OWNER', 'ADMIN', 'CART_ALERT', 'NOTIFY_사장님'].filter(function (k) { return !v[k]; }) })).setMimeType(ContentService.MimeType.JSON);
  }
  if (p.action === 'cart') {
    const json = JSON.stringify(getCart(p.date));
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + json + ')' + 옛판깨우기_())
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }
  // ⚠️ 2026-10-01 — 매장앱이 「오늘 고기 발주·입고가 나갔나」를 두 폰에서 같이 봅니다. 오늘고기_() 참고
  if (p.action === 'meatToday') {
    let json;
    try { json = JSON.stringify(오늘고기_()); }
    catch (err) { json = JSON.stringify({ ok: false, error: err.message }); }
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + json + ')')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }
  // 🔎 26-10-28 읽기만 — 발주가 서버에 들어왔는지 Claude 가 바로 확인 (사장님 「바로 확인할 수 있게 해 줘」)
  //    월요일 고기 발주가 기록 0줄 · 알림톡도 안 옴 → 볼 길이 없어 원인을 못 가림. 아무것도 쓰거나 보내지 않음 · 전화번호 안 줌
  // 🔍 26-11-08 발주 바구니 최근 기록 — 읽기만 · 번호는 안 줌 (사장님 「일요일 20:30 지났는데 솔라피에 기록 없음 · 정확하게 문자 나가는지 확인」)
  if (p.action === 'cartLog') {
    const sh = getCartSheet_(), last = sh.getLastRow(), n = Math.min(Number(p.n) || 40, 200);
    const rows = last < 2 ? [] : sh.getRange(Math.max(2, last - n + 1), 1, Math.min(n, last - 1), 8).getDisplayValues();
    const fs = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName('식자재발주'), fl = fs ? fs.getLastRow() : 0;
    const food = fl < 2 ? [] : fs.getRange(Math.max(2, fl - 14), 1, Math.min(15, fl - 1), 6).getDisplayValues();
    return ContentService.createTextOutput(JSON.stringify({ ok: true, now: Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'), 바구니: rows, 식자재발주: food })).setMimeType(ContentService.MimeType.JSON);
  }
  if (p.action === 'orderLog') {
    let json;
    try { json = JSON.stringify(발주기록보기_(Math.min(Number(p.n) || 15, 60))); }
    catch (err) { json = JSON.stringify({ ok: false, error: err.message }); }
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }
  // ⚠️ 2026-10-01 — 매장앱 「오늘은」 카드가 읽어가는 길입니다. 아래 brief_() 참고
  if (p.action === 'brief') {
    let json;
    try { json = JSON.stringify(brief_(p)); }
    catch (err) { json = JSON.stringify({ ok: false, error: err.message }); }
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + json + ')')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }

  return HtmlService
    .createHtmlOutputFromFile('index')
    .setTitle('백석점 발주·입고')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ② POST 수신
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function doPost(e) {
  let data = null;
  try {
    data = JSON.parse(e.postData.contents);
    if (data.type === 'order')      return handleOrder(data);
    if (data.type === 'stock')      return handleStock(data);
    if (data.type === 'food_order') return handleFoodOrder(data); // [v2.0]
    if (data.type === 'liquor_set') return 주류설정_(data);        // [26-10-04] 주류 잔여·체크 두 폰 공유
    if (data.type === 'cart_add')    return cartAdd(data);        // [v3.0] 담기
    if (data.type === 'cart_remove') return cartRemove(data);     // [v3.0] 빼기
    if (data.type === 'cart_absorb') return cartAbsorb(data);     // [v4.0] ⚠️ v5 에서 안 씁니다
    if (data.type === 'cart_send')   return cartSend(data);       // [v4.0] 사람이 보내기
    if (data.type === 'cart_set')    return cartSet(data);        // [v5.0] 이 품목을 정확히 N 으로
    if (data.type === 'cash_alert')  return cashAlert(data);      // 마감 시재 부족 알림
    if (data.type === 'holiday_add')    return holidayAdd(data);     // [v3.1] 임시휴무
    if (data.type === 'holiday_remove') return holidayRemove(data);
    return jsonResponse({ ok: false, message: '알 수 없는 type' });
  } catch (err) {
    console.log('doPost 오류: ' + err.message);
    같은것풀기_(data);
    return jsonResponse({ ok: false, message: err.message });
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ②-B 발주 바구니 [v3.0] — 2026-09-22
//
//  왜 만들었나
//    그전에는 「발송」을 누르면 그 자리에서 문자가 나갔습니다.
//    여러 명이 각자 폰에서 누르면 각각 나갑니다. 서로 모릅니다.
//    ⚠️ 2026-09-19 원당에서 콩나물 문자가 세 번 나갔습니다.
//
//    이제는 담아만 둡니다. 문자는 정해진 시각에 한 번만 나갑니다.
//    몇 번을 담아도 나가는 건 한 번입니다 — 중복이 구조적으로 불가능합니다.
//
//  🔴 2026-09-27 [v4.0] — 자동 발송을 껐습니다. 사람이 보냅니다
//
//  사장님 말:
//    「무조건 식자재발주는 켤 거야. 미리 장바구니에 담아놓으면
//      추후에 발주하는 데 도움이 되게끔만 사용되면 됨」
//    「굳이 업체별로 시간 제한을 둘 필요 없을 것 같아. 단 알림만 오게끔」
//
//  ⚠️ 왜 바꿨나 — 2026-09-27 사진으로 확인된 사고
//    바구니(서버)와 화면 체크(ST)가 따로 놀았습니다.
//      마감체크 gr2 에서 온 대파 5   키 = 미락:대파:gr2
//      마감체크 gl1 에서 온 대파 1   키 = 미락:대파:gl1
//      발주앱에서 직접 체크한 대파 13 키 = 미락:대파:      ← 출처가 빔
//    셋이 각각 살아남아 19가 될 판이었습니다.
//    ⚠️ 게다가 미리보기는 화면 체크만 보여줘서 「대파 13」이라고 거짓말했습니다.
//
//  이제 이렇게 돕니다
//    ① 앱을 열면 바구니를 화면 체크로 **가져옵니다** (cart_absorb)
//       같은 품목은 출처가 달라도 합칩니다. 대파 5+1 → 6
//       가져간 줄은 '흡수' 로 표시되어 두 번 들어가지 않습니다
//    ② 사람이 보고 고칩니다 (6 → 13)
//    ③ 「발주하기」를 누르면 그때 나갑니다 (cart_send)
//       ⚠️ 시간 제한이 없습니다. 언제 눌러도 나갑니다
//    ④ 나간 뒤 사장님께 카톡 요약이 갑니다
//
//  알림 (자동 발송 대신)
//    21:30   미락 — 22:30 마감 전에 알립니다
//    23:30   나머지
//    ⚠️ 사장님 번호(끝 4121)로만 갑니다 (사장님 지정 2026-09-27)
//
//    주류      ⚠️ 바구니를 안 씁니다. 재고를 세어 그 자리에서 보냅니다
//              사장님: 「주류는 지금처럼이 딱 좋아」
//
//  ── 고치지 않고 쌓기만 합니다 ─────────────────────────
//    담기도 빼기도 보냄도 전부 새 줄입니다.
//    ① 두 폰이 동시에 눌러도 서로 덮어쓸 일이 없습니다
//    ② 「누가 언제 무엇을」이 통째로 남습니다
//    읽을 때 품목마다 마지막 줄만 보면 지금 상태가 됩니다.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const CART_SHEET = '발주바구니';

// 업체별 보내는 시각. 여기 없는 업체는 기본(00:25)입니다.
const CART_TIME = {
  '미락': { hour: 22, min: 25, nextDay: false, 마감: '22:30' },
};
const CART_TIME_DEFAULT = { hour: 0, min: 25, nextDay: true, 마감: '00:30' };

// ⚠️ 바구니를 안 쓰는 업체. 주류는 재고를 세어 그때그때 보냅니다.
const CART_SKIP = ['주류'];
// 🥬 26-12-26 새벽 1시에 저절로 안 보내는 업체 — 안 보낸 것은 다음 날 바구니로 이어짐 (getCart)
const 자동안함_ = ['미락'];

// ── 🔔 발주 알림 [v4.0] 2026-09-27 ──────────────────────
//
//  자동 발송을 껐으므로 「넣으세요」를 알려주는 것이 유일한 안전장치입니다.
//  ⚠️ 이게 안 오면 발주가 통째로 빠집니다. 여기를 지우지 마십시오.
//
//  사장님 지정: 사장님 번호(끝 4121)로만 보냅니다
const CART_ALERT_PHONE = 번호표_().CART_ALERT || '';

// 몇 시에 어느 업체를 알릴 것인가. 영업일 기준 시각입니다 (24시 = 자정)
//   ⚠️ 미락은 22:30 이 업체 마감이라 21:30 에 알립니다. 한 시간 여유
const CART_ALERTS = [
  { hour: 21, min: 30, 업체들: ['미락'],  이름: '미락' },
  { hour: 23, min: 30, 업체들: null,     이름: '나머지' },   // null = 미락 빼고 전부
];

// 한 번 알리고 안 보냈으면 이만큼 뒤에 한 번 더
const CART_ALERT_REPEAT_MIN = 45;

// 🔴 2026-10-02 — 「발주 넣으세요」 문자를 끕니다
//    사장님: 「발주넣으세요 알림은 문자로 안해도됨. 통합앱이 생겼으니 통합앱에서 알림나오는게 훨씬좋음」
//    → 매장앱 폰 알림이 대신합니다 (사장앱 서버 owner-staff · 21:30 미락 · 22:00 · 23:30)
//    ⚠️ 다시 문자로 받으려면 true. 코드는 지우지 않았습니다
const CART_ALERT_SMS = false;

// ── 가져갈 것 알림 (2026-09-25) ────────────────────────
//
//  사장님 말:
//    「사장님 탭에 문자는 와야 해. 하지만 14시쯤에는 알림이 와야
//      내가 가지러 들렀다가 가는 거야」
//
//  「사장님」 탭은 업체가 아니라 사장님이 직접 가져오는 것들입니다.
//  (국수소스·파장소스·감미 등)
//  새벽 00:25 문자는 「무엇이 떨어졌나」이고,
//  14시 문자는 「오늘 들러서 가져갈 것」입니다. 쓰임이 다릅니다.
//
//  ⚠️ 새벽 문자는 끝 5322 로, 낮 알림은 끝 4121 로 갑니다.
//     둘은 다른 번호이고 다른 시각입니다.
const CART_NOTIFY = {
  '사장님': { 번호: 번호표_().NOTIFY_사장님 || '', hour: 14, min: 0 },
};

// 그 영업일 것을 언제 알릴 것인가 — 문자가 나간 날(영업일+1) 낮입니다
function cartNotifyAt_(bizDate, supplier) {
  const c = CART_NOTIFY[supplier];
  if (!c) return null;
  const t = new Date(bizDate);
  t.setDate(t.getDate() + 1);        // 00:25 에 나가므로 하루 뒤가 발송일입니다
  t.setHours(c.hour, c.min, 0, 0);
  return t;
}

function cartTime_(supplier) {
  return CART_TIME[supplier] || CART_TIME_DEFAULT;
}

// ══════════════════════════════════════════════════════════
//  쉬는 날  (2026-09-25)
//
//  ⚠️ 제가 발주를 「담기 + 예약 발송」으로 바꾸면서 원래 있던 휴무 판단을
//     새 길로 안 옮겼습니다. 그래서 화요일에도, 미락이 쉬는 일요일에도
//     문자가 나가고 있었습니다. 사장님 말: 「원래 잘했잖아」 — 맞습니다.
//
//  사장님이 정한 방식:
//    「받을 날」을 먼저 찾고 그 전날 밤에 보낸다.
//    예) 미락 휴무가 수·목이면, 월요일 발주는 목 22:25 에 나가야
//        금요일 장사할 때 받는다.
//
//  정기휴무는 여기 두고, 임시휴무는 사장님이 앱에서 넣습니다.
//  ⚠️ 둘이 겹쳐도 상관없습니다. 그냥 「쉬는 날」로 합쳐서 봅니다.
// ══════════════════════════════════════════════════════════

const 우리휴무요일_ = 2;                      // 화요일 (0=일)

// 업체별 정기 휴무 요일 (사장님 확인 2026-09-25)
//   ⚠️ 주류는 「수·목·일에 주문 가능」이지만 막지 않습니다.
//      업체가 쉴 때 미리 넣어달라고 하는 일이 있어서, 안내만 하고 판단은 사람이 합니다.
const 업체휴무요일_ = {
  '미락': [0],        // 일요일
  // 콩나물 · 네이버 · 사장님 · 배달관련 · 원당 · 음료수 — 쉬는 날 없음
};

const HOLIDAY_SHEET = '휴무일';

// ── 임시 휴무 읽기 ──────────────────────────────────────
//    시트 「휴무일」: 시작일 · 종료일 · 대상 · 사유
//    대상이 '전체' 면 가게 휴무, 업체 이름이면 그 업체만
function getHolidaySheet_() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sheet = ss.getSheetByName(HOLIDAY_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(HOLIDAY_SHEET);
    sheet.appendRow(['시작일', '종료일', '대상', '사유', '넣은시각', '폰']);
    sheet.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#fee2e2');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

let _임시휴무 = null;      // 한 번 읽으면 이 실행 동안 재사용합니다
function 임시휴무_() {
  if (_임시휴무) return _임시휴무;
  _임시휴무 = [];
  try {
    const sheet = getHolidaySheet_();
    const last = sheet.getLastRow();
    if (last >= 2) {
      sheet.getRange(2, 1, last - 1, 4).getValues().forEach(function (r) {
        const s = 날짜글_(r[0]), e = 날짜글_(r[1]) || 날짜글_(r[0]);
        if (!s) return;
        _임시휴무.push({ 시작: s, 끝: e, 대상: String(r[2] || '전체').trim(), 사유: String(r[3] || '') });
      });
    }
  } catch (err) {
    // ⚠️ 못 읽어도 멈추지 않습니다. 정기휴무만으로 판단합니다.
    console.log('휴무일 탭 읽기 실패: ' + err.message);
  }
  return _임시휴무;
}

// 어떤 모양으로 적혀 있어도 yyyy-MM-dd 로 맞춥니다
function 날짜글_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd');
  const m = String(v || '').match(/(\d{2,4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (!m) return '';
  let y = parseInt(m[1], 10); if (y < 100) y += 2000;
  const p = n => String(n).padStart(2, '0');
  return y + '-' + p(parseInt(m[2], 10)) + '-' + p(parseInt(m[3], 10));
}

// ── 그날 쉬나 ───────────────────────────────────────────
function 우리쉬나_(d) {
  if (d.getDay() === 우리휴무요일_) return true;
  // ⚠️ 26-10-07 법정 공휴일 줄을 뺐습니다. 위 v2.2 설명대로 우리 가게는 공휴일에도 엽니다
  //    (이 함수는 9/25 에 만들고 아무도 안 불러서 틀린 채로 남아 있었습니다. 이제 발주 예약이 부릅니다)
  const key = Utilities.formatDate(d, 'Asia/Seoul', 'yyyy-MM-dd');
  return 임시휴무_().some(function (h) {
    return h.대상 === '전체' && key >= h.시작 && key <= h.끝;
  });
}

function 업체쉬나_(d, supplier) {
  const 요일들 = 업체휴무요일_[supplier] || [];
  if (요일들.indexOf(d.getDay()) >= 0) return true;
  const key = Utilities.formatDate(d, 'Asia/Seoul', 'yyyy-MM-dd');
  return 임시휴무_().some(function (h) {
    return h.대상 === supplier && key >= h.시작 && key <= h.끝;
  });
}

// ── 받을 수 있는 첫날 ───────────────────────────────────
//    담은 다음날부터 하루씩 밀며 「우리도 열고 업체도 여는 날」을 찾습니다.
function 받을날_(bizDate, supplier) {
  const d = new Date(bizDate);
  d.setDate(d.getDate() + 1);
  for (let i = 0; i < 21; i++) {                       // 3주까지만 봅니다
    if (!우리쉬나_(d) && !업체쉬나_(d, supplier)) return d;
    d.setDate(d.getDate() + 1);
  }
  return d;
}

// ── 그 영업일에 이 업체가 나갈 시각 ─────────────────────
//
//  ⚠️ 받을 날을 먼저 정하고 거기서 거꾸로 셉니다.
//     미락은 밤 22:25 에 보내면 다음날 받습니다  → 받을날 하루 전
//     나머지는 자정 넘어 00:25 에 보내면 그날 받습니다 → 받을날 당일
//
//  ⚠️ 00:25 는 달력으로는 다음날 새벽이지만 「그 전날 밤」입니다.
//     2026-09-25 에 사장님이 이걸 「목요일에 보낸다」로 읽고 되물으셨습니다.
//     원래 쓰던 「오전 8시 전은 전날 영업분」과 같은 셈법입니다.
//       월화수 휴무 → 받을날 목요일 → 발송 10/1 00:25 = 수요일 밤
function cartSendAt_(bizDate, supplier) {
  const c = cartTime_(supplier);
  const 받는날 = 받을날_(bizDate, supplier);
  const t = new Date(받는날);
  if (!c.nextDay) t.setDate(t.getDate() - 1);          // 미락처럼 전날 밤에 보내는 경우
  t.setHours(c.hour, c.min, 0, 0);
  return t;
}

// ════════════════════════════════════════════════════════════
// 📋 brief — 매장앱 「오늘은」 카드 (2026-10-01)
//
//  사장님 질문: 「전날 고기 주문을 넣든 안넣든 데이터가 있을텐데 왜 최상단에 그게 안뜸?」
//  → 데이터는 「발주기록」 탭에 있었습니다. **읽어가는 길이 없었을 뿐입니다.**
//
//  무엇을 주나
//    meatIn        오늘 들어오는 고기   ← 어제 보낸 고기 발주 (발주기록 탭)
//    bossOrder     👤 사장님이 사 올 것  ← 어제 나간 바구니 문자
//    wondangOrder  🧂 원당에서 가져올 것
//    daepa         어제 시킨 대파 단수   ← 「대파김치 하는 날」 판단에 씁니다
//    cashShort     ⚠️ 아직 null 입니다 — 시재는 **마감 GAS** 에 있습니다
//    notices       ⚠️ 아직 null 입니다 — 사장님이 적는 곳을 아직 안 만들었습니다
//
//  ⚠️ null 을 주면 앱이 그 칸을 **아예 안 그립니다.** 빈 칸이 생기지 않습니다.
// ════════════════════════════════════════════════════════════

function brief_(p) {
  const 지점 = '백석점';
  const 오늘 = getBusinessDate(new Date());

  // ⚠️ 「오늘 들어오는 고기」는 **어제 보낸 발주**입니다.
  //    수요일은 이틀 전(월요일) 것입니다 — 화요일은 업체가 쉬어서
  //    월요일 발주가 화요일 저녁에 나가고 수요일에 들어옵니다.
  const 뒤로 = (오늘.getDay() === 3) ? 2 : 1;
  const 전날 = new Date(오늘); 전날.setDate(전날.getDate() - 뒤로);
  const 전날키 = formatDate(전날);

  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  // ── 오늘 들어오는 고기 ────────────────────────────────
  let meatIn = [];
  const os = ss.getSheetByName(CONFIG.SHEET_ORDER);
  if (os && os.getLastRow() > 1) {
    const v = os.getRange(2, 1, os.getLastRow() - 1, 12).getValues();
    for (let i = v.length - 1; i >= 0; i--) {         // 최근 것부터
      if (String(v[i][0]).trim() !== 전날키) continue;
      if (String(v[i][1]).trim() !== 지점) continue;
      const 곱 = Number(v[i][7]) || 0, 대 = Number(v[i][8]) || 0, 막 = Number(v[i][9]) || 0;
      if (곱) meatIn.push('곱창 ' + 곱);
      if (대) meatIn.push('대창 ' + 대);
      if (막) meatIn.push('막창 ' + 막);
      String(v[i][10] || '').split(',').forEach(function (x) {
        x = x.trim(); if (x) meatIn.push(x);
      });
      break;                                          // 그날 한 줄만
    }
  }

  // ── 어제 나간 바구니 문자에서 사장님·원당·대파 ──────────
  //    ⚠️ 「보냄」 행의 품목 칸에는 문자 **전문**이 들어 있습니다.
  //       둘째 줄이 품목 목록입니다:  [백석점 발주 10/2(목)]\n대파 5, 고추
  let bossOrder = [], wondangOrder = [], daepa = null;
  // 📨 [26-10-06] 어제 나간 발주 전부 — 사장님 요약 문자 대신 매장앱에 띄웁니다
  //    사장님: 「발주완료문자 … 이제 이거 없애주고 차라리 통합앱에 나오게끔해줘. 어제 발주 했던부분 보이게끔 해줘. 가볍게」
  const sentOrders = [], sentIdx = {};
  // ⚠️ 수요일은 월요일 것 + 화요일 낮에 넣은 것(화 20:30 예약 · 화요일 날짜로 남음) 둘 다 봅니다
  const 날짜들 = [전날키];
  if (뒤로 === 2) { const 화 = new Date(오늘); 화.setDate(화.getDate() - 1); 날짜들.push(formatDate(화)); }
  const cs = getCartSheet_();
  if (cs.getLastRow() > 1) {
    const n = Math.min(500, cs.getLastRow() - 1);
    const v = cs.getRange(cs.getLastRow() - n + 1, 1, n, 9).getValues();
    v.forEach(function (r) {
      /* 🥬 26-11-14 사장님 「다음날 이월돼서 한 번에 보낸 미락에 대파 개수가 많은데 대파김치 계산기가 안 올라옴」
         예약으로 나간 줄(폰 칸 「… 예약」)은 B칸이 「처음 담은 영업일」(금·토)이라 월요일의 「어제(일)」에 안 걸렸음
         → 예약으로 나간 줄은 **실제로 보낸 시각(A)**의 영업일로 셈 · 바로 보낸 줄은 옛 그대로 B칸 */
      const 예약줄 = String(r[7] || '').indexOf('예약') >= 0 && r[0] instanceof Date;
      const 줄날짜 = 예약줄 ? formatDate(getBusinessDate(r[0])) : (r[1] instanceof Date) ? formatDate(r[1]) : String(r[1]).trim();
      if (날짜들.indexOf(줄날짜) < 0) return;
      if (String(r[2]).trim() !== 지점) return;
      if (String(r[6] || '') !== '보냄' && String(r[6] || '') !== '보냄(실패)') return;   // ⚠️ 「예약보냄」은 표시용이라 뺍니다
      const 업체 = String(r[3] || '').trim();
      const 줄들 = String(r[4] || '').split('\n');
      // ⚠️ 짧은 문자(SMS)는 한 줄에 「[백석점 발주 10/5(월)] 대파 5, 고추」 — 머리글을 떼야 첫 품목이 「대파」로 잡힙니다 (26-10-06)
      const 품목글 = 문자품목글_(r[4]);
      const 품목 = 품목글.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      if (sentIdx[업체] === undefined) { sentIdx[업체] = sentOrders.length; sentOrders.push({ supplier: 업체, items: [], at: rowHHMM_(r[0]), failed: false }); }
      const so = sentOrders[sentIdx[업체]];
      so.items = so.items.concat(품목);
      if (String(r[6]) === '보냄(실패)') so.failed = true;
      if (업체 === '사장님') bossOrder = bossOrder.concat(품목);
      if (업체 === '원당')   wondangOrder = wondangOrder.concat(품목);
      if (업체 === '미락') {
        품목.forEach(function (x) {
          const m = x.match(/^대파\s*(\d+(?:\.\d+)?)?$/);
          if (m) daepa = (daepa || 0) + (m[1] ? parseFloat(m[1]) : 1);
        });
      }
    });
  }

  return {
    ok: true,
    date: formatDate(오늘), basedOn: 전날키,
    meatIn: meatIn,
    bossOrder: bossOrder, wondangOrder: wondangOrder,
    daepa: daepa,
    sentOrders: sentOrders,
    holidays: 다가오는휴무_(오늘),
    cashShort: null,   // ⚠️ 시재는 마감 GAS 에 있습니다. 나중에 잇습니다
    notices: null,     // ⚠️ 사장님이 적는 곳을 아직 안 만들었습니다
  };
}

// 📅 26-10-07 「휴무일이 있을 경우 미리 알려줘야 … 대략 5일 전부터 … 휴무일이 끝났을 때 같이 없어지면」
//    시트 「휴무일」 의 임시휴무만 (정기휴무는 매주라 안 띄움)
function 다가오는휴무_(오늘) {
  const 키 = function (d) { return Utilities.formatDate(d, 'Asia/Seoul', 'yyyy-MM-dd'); };
  const 오늘키 = 키(오늘);
  const 닷새 = new Date(오늘); 닷새.setDate(닷새.getDate() + 5);
  const 닷새키 = 키(닷새);
  /* 🗓 26-11-07 사장님 「미락 휴무 D-1 이라고 금요일날 뜸. 그러면 당연히 헷갈리니 … 목요일에 무조건 하게끔」
     D-day 는 휴무 첫날이 아니라 「마지막 발주일」 기준 — 휴무 전날에 받으려면 그 전날 밤에 넣어야 함
       예) 미락 토·일 휴무 → 금요일 밤 발주는 토요일 배달이라 안 옴 → 마지막 발주 = 목요일
     last = 오늘 이후로 거꾸로 세어 「받을 날이 휴무 전」인 마지막 영업일 (우리 휴무·다른 휴무도 건너뜀) · 가게 휴무(전체)는 그대로 */
  const 마지막발주_ = function (h) {
    if (h.대상 === '전체' || h.대상 === '주류') return '';
    const 첫 = new Date(h.시작 + 'T12:00:00+09:00');
    for (let i = 1; i <= 10; i++) {
      const d = new Date(첫); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
      if (우리쉬나_(d)) continue;
      if (키(받을날_(d, h.대상)) < h.시작) return 키(d);
    }
    return '';
  };
  return 임시휴무_().filter(function (h) { return h.끝 >= 오늘키 && h.시작 <= 닷새키 && h.대상.indexOf('_취소') < 0; })
    .map(function (h) {
      const 전날 = new Date(h.시작 + 'T12:00:00+09:00'); 전날.setDate(전날.getDate() - 1); 전날.setHours(0, 0, 0, 0);
      let 보낼 = '';
      if (h.대상 !== '전체') {
        const 받 = 받을날_(전날, h.대상);
        const t = new Date(받); t.setDate(t.getDate() - 1); t.setHours(20, 30, 0, 0);   // 26-10-18 22:00 으로 바꿨다가 같은 날 20:30 으로 되돌림 (사장님 「화요일 20시 30분 … 동일하게」)
        // 26-11-15 보낼 날이 영업일이면 20:30 예약이 아니라 그날 밤 평소처럼 (발주예약시각_ 과 같은 기준)
        보낼 = 우리쉬나_(t) ? 때글_(t) : 때글_(t).replace(/ \d\d:\d\d$/, '') + ' 밤 (평소처럼)';
      }
      return { target: h.대상, from: h.시작, to: h.끝, sendAt: 보낼, last: 마지막발주_(h) };
    });
}

/** 🔍 brief 가 무엇을 주는지 눈으로 보기 — 읽기만 합니다 (안전) */
function brief_확인() {
  const r = brief_({});
  Logger.log('기준 날짜(어제): ' + r.basedOn);
  Logger.log('오늘 들어오는 고기: ' + (r.meatIn.length ? r.meatIn.join(', ') : '(없음)'));
  Logger.log('👤 사장님: ' + (r.bossOrder.length ? r.bossOrder.join(', ') : '(없음)'));
  Logger.log('🧂 원당: ' + (r.wondangOrder.length ? r.wondangOrder.join(', ') : '(없음)'));
  Logger.log('대파: ' + (r.daepa == null ? '(없음)' : r.daepa + '단'));
}


function getCartSheet_() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sheet = ss.getSheetByName(CART_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(CART_SHEET);
    sheet.appendRow(['시각', '영업일', '지점', '업체', '품목', '수량', '상태', '폰', '출처']);
    sheet.getRange(1, 1, 1, 9).setFontWeight('bold').setBackground('#dbeafe');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// ⚠️ 「출처」가 왜 필요한가 — 2026-09-22
//
//    마감체크리스트의 여러 줄이 발주에서는 한 품목으로 모입니다.
//
//      라면용대파 · 다진대파 · 전골용대파  →  미락 대파 1개씩
//      대파김치                          →  미락 대파 5개
//
//    사장님 말: 「라면용대파, 대파김치를 체크했다? = 대파 6개」
//
//    ⚠️ 출처가 없으면 마지막에 담은 것만 남아 5개가 됩니다.
//       출처를 같이 적어두면 「대파:gl1=1」 「대파:gr2=5」로 따로 세어 6개가 됩니다.
//       그리고 라면용대파만 빼면 5개로 알아서 줄어듭니다.
//
//    출처가 없는 것(발주앱에서 그냥 담은 것)은 '' 이고, 그것도 한 자리를 차지합니다.

// ── 임시 휴무 넣기·빼기·보기 (2026-09-25) ───────────────
//
//  ⚠️ 정기 휴무(화요일·미락 일요일)는 코드에 있습니다. 여기는 임시만 다룹니다.
//     사장님 말: 「정기휴무는 가지고 있되, 임시적인 휴무를 내가 정할 수 있게」
function holidayAdd(data) {
  return cartLock_(function () {
    const 시작 = 날짜글_(data.from);
    const 끝   = 날짜글_(data.to) || 시작;
    const 대상 = String(data.target || '전체').trim();
    if (!시작) return jsonResponse({ ok: false, message: '날짜를 못 읽었습니다' });

    getHolidaySheet_().appendRow([
      시작, 끝, 대상, String(data.reason || ''), new Date(), String(data.device || ''),
    ]);
    _임시휴무 = null;                    // 다시 읽게 합니다
    return jsonResponse({ ok: true, from: 시작, to: 끝, target: 대상 });
  });
}

function holidayRemove(data) {
  return cartLock_(function () {
    const 시작 = 날짜글_(data.from);
    const 대상 = String(data.target || '전체').trim();
    const sheet = getHolidaySheet_();
    const last = sheet.getLastRow();
    if (last < 2) return jsonResponse({ ok: false, message: '지울 것이 없습니다' });

    // ⚠️ 뒤에서부터 지웁니다. 앞에서 지우면 줄 번호가 밀려 엉뚱한 줄이 지워집니다.
    const rows = sheet.getRange(2, 1, last - 1, 3).getValues();
    let 지움 = 0;
    for (let i = rows.length - 1; i >= 0; i--) {
      if (날짜글_(rows[i][0]) === 시작 && String(rows[i][2] || '전체').trim() === 대상) {
        // ⚠️ 26-10-07 지우지 않습니다 (절대 규칙 ④) — 대상에 「_취소」를 붙이면 어느 업체와도 안 맞습니다
        sheet.getRange(i + 2, 3).setValue(대상 + '_취소');
        지움++;
      }
    }
    _임시휴무 = null;
    return jsonResponse({ ok: 지움 > 0, removed: 지움 });
  });
}

function holidayList() {
  const 오늘 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  // 이미 지난 것은 안 보여줍니다. 시트에는 기록으로 남습니다.
  // ⚠️ 26-10-09 「_취소」 를 걸러야 합니다 — 안 거르면 「미락_취소」가 목록에 그대로 보였습니다
  return 임시휴무_().filter(function (h) { return h.끝 >= 오늘 && h.대상.indexOf('_취소') < 0; })
    .sort(function (a, b) { return a.시작 < b.시작 ? -1 : 1; })
    .map(function (h) { return { from: h.시작, to: h.끝, target: h.대상, reason: h.사유 || '' }; });
}

// ── 담기 ────────────────────────────────────────────────
function cartAdd(data) {
  return cartLock_(function () {
    const items = data.items || [];
    if (!items.length) return jsonResponse({ ok: false, message: '담을 것이 없습니다' });

    const now  = new Date();
    const biz  = getBusinessDate(now);
    const 지점  = (typeof BRANCH !== 'undefined') ? BRANCH : '백석점';

    const 거절 = [];
    const 넘김 = [];     // 마감이 지나 다음 영업일로 넘어간 업체
    const rows = [];

    items.forEach(function (it) {
      const 업체 = String(it.supplier || '');

      if (CART_SKIP.indexOf(업체) >= 0) {
        거절.push(업체 + ' 은 바구니를 쓰지 않습니다');
        return;
      }
      // ⚠️ [v4.0] 2026-09-27 — 시각에 따라 날짜를 옮기지 않습니다.
      //
      //    그전에는 「보낼 시각이 지났으면 다음 영업일로 넘김」이었습니다.
      //    ⚠️ 미락은 22:25 에 나가는데 마감 작업은 00시 넘어서 합니다.
      //       그래서 마감 중에 담은 미락 품목은 **언제나** 하루 늦었습니다.
      //       게다가 no-cors 라 화면이 답장을 못 읽어 아무도 몰랐습니다.
      //
      //    이제 자동 발송이 없으므로 넘길 이유가 없습니다.
      //    담긴 것은 그 영업일에 그대로 남고, 사람이 앱에서 보고 보냅니다.
      var 담을영업일 = biz;
      rows.push([now, formatDate(담을영업일), 지점, 업체, String(it.item || ''),
                 String(it.qty || ''), '담김', String(data.device || ''),
                 String(it.src || '')]);
    });

    if (rows.length) {
      const sheet = getCartSheet_();
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 9).setValues(rows);
    }
    return jsonResponse({ ok: rows.length > 0, added: rows.length,
                          rejected: 거절, movedToNextDay: 넘김 });
  });
}

// ── 빼기 ────────────────────────────────────────────────
function cartRemove(data) {
  return cartLock_(function () {
    const items = data.items || [];
    if (!items.length) return jsonResponse({ ok: false, message: '뺄 것이 없습니다' });

    const now = new Date();
    const biz = getBusinessDate(now);
    const 지점 = (typeof BRANCH !== 'undefined') ? BRANCH : '백석점';

    const rows = items.map(function (it) {
      return [now, formatDate(biz), 지점, String(it.supplier || ''),
              String(it.item || ''), '', '뺌', String(data.device || ''),
              String(it.src || '')];
    });
    const sheet = getCartSheet_();
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 9).setValues(rows);
    return jsonResponse({ ok: true, removed: rows.length });
  });
}

// ── 지금 담겨 있는 것 ────────────────────────────────────
//    품목마다 마지막 줄만 봅니다. 마지막이 「담김」이면 담긴 것입니다.
// 출처별 수량을 더합니다. { gl1:1, gl3:1, gr2:5 } → 7
// ⚠️ 같은 출처를 둘이 눌러도 한 번만 셉니다 (마지막 값만 담겨 있습니다)
function 출처합_(출처별) {
  if (!출처별) return 0;
  let s = 0;
  Object.keys(출처별).forEach(function (k) { s += 출처별[k] || 0; });
  return s;
}

function getCart(dateStr) {
  const now  = new Date();
  const biz  = getBusinessDate(now);
  const date = dateStr || formatDate(biz);

  const sheet = getCartSheet_();
  const last  = sheet.getLastRow();
  if (last < 2) { const 주류0 = 주류상태_(date); return { ok: true, date: date, items: [], sent: 주류0.sent ? { '주류': 주류0.sent } : {}, notified: {}, liquor: 주류0 }; }

  // 하루치만 보면 되므로 끝에서 600줄만 읽습니다
  const from = Math.max(2, last - 600 + 1);
  const rows = sheet.getRange(from, 1, last - from + 1, 9).getValues();

  const 본것  = {};   // 이 품목은 확정됐다 (더 안 본다)
  const 더한것 = {};   // [v5.0] 확정 전까지 더한 수량
  const 더했나 = {};   // [v5.0] ⚠️ 수량 0 인 토글 품목도 「담겼다」를 알아야 합니다
  const 합계  = {};   // [v5.0] 최종 수량
  const 정보  = {};   // [v5.0] 업체·품목 이름 등
  const 계속  = {};   // [v5.0] false = 꺼진 품목
  const 담긴것 = [];
  const 보냄  = {};
  const 알림  = {};   // 「가져갈 것」을 이미 알린 업체
  const 발주알림  = {};   // [v4.0] 「발주 넣으세요」를 알린 시각 (영업일 기준 분)
  const 발주알림두번 = {};
  const 보낸내용 = [];   // 📨 26-10-25 오늘 업체로 나간 문자의 품목

  /* 📦 26-10-18 이어 담기 — 사장님 「토요일 담은 식자재는 일요일까지 유효하게끔」
     오늘 바구니를 볼 때, 어제 담고 안 보낸 업체 중 「어제 보냈어도 오늘 보내도 받는 날이 같은」 업체(미락 토→일)는 어제 것을 오늘 바구니에 넣음
     ⚠️ 오늘 화면(date 를 안 주거나 오늘)일 때만 · 어제가 우리 휴무면 안 함 */
  /* 📦 26-11-15 여러 날 이어 담기 — 금(보류)→토(보류)→일 처럼 이틀 넘게 모인 것도 보낼 날 바구니로
     하루씩 거슬러 가며 「그날 받을 날 = 오늘 받을 날」인 동안만 · 우리 휴무일을 만나면 멈춤 (그 길은 20:30 예약) · 7일까지 */
  const 이어 = {}, 이어날 = {};   // 이어[업체] = true · 이어날[업체][날짜글] = true
  if (date === formatDate(biz)) {
    const 날별 = {};   // 날짜글 → {담: {업체}, 나감: {업체}}
    rows.forEach(function (r) { const d = (r[1] instanceof Date) ? formatDate(r[1]) : String(r[1]);
      const st = String(r[6]), u = String(r[3]); const x = 날별[d] = 날별[d] || { 담: {}, 나감: {} };
      if (st === '담김' || st === '정함') x.담[u] = true; if (/^(보냄|예약)/.test(st)) x.나감[u] = true; });
    const 오늘받 = {}, 끊김 = {};   // 끊김[업체] — 더 가까운 날에 이미 나갔으면 그보다 옛날 것은 안 가져옴 (그때 같이 나갔음)
    const 오늘x = 날별[formatDate(biz)]; if (오늘x) Object.keys(오늘x.나감).forEach(function (u) { 끊김[u] = true; });
    for (let k = 1; k <= 7; k++) {
      const d = new Date(biz); d.setDate(d.getDate() - k);
      if (우리쉬나_(d)) break;
      const 글 = formatDate(d), x = 날별[글]; if (!x) continue;
      Object.keys(x.나감).forEach(function (u) { 끊김[u] = true; });
      Object.keys(x.담).forEach(function (u) {
        if (끊김[u]) return;
        try {
          if (오늘받[u] === undefined) 오늘받[u] = Utilities.formatDate(받을날_(biz, u), 'Asia/Seoul', 'yyyy-MM-dd');
          if (자동안함_.indexOf(u) < 0 && Utilities.formatDate(받을날_(d, u), 'Asia/Seoul', 'yyyy-MM-dd') !== 오늘받[u]) return;   // 26-12-26 미락은 01시에 안 나가므로 받을 날이 달라도 이어 감
          이어[u] = true; (이어날[u] = 이어날[u] || {})[글] = true;
        } catch (e) {}
      });
    }
  }

  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    // ⚠️ 영업일은 '26.09.22(화)' 같은 글자로 저장돼 있습니다.
    //    이걸 다시 날짜로 바꾸려 하면 Invalid Date 가 되어 하루치가 통째로 안 잡힙니다.
    //    시트가 날짜로 인식해 버린 줄만 formatDate 를 태웁니다.
    const 줄날짜 = (r[1] instanceof Date) ? formatDate(r[1]) : String(r[1]);
    if (줄날짜 !== date) {
      if (!(이어날[String(r[3])] && 이어날[String(r[3])][줄날짜] && /^(담김|정함|끔|뺌)$/.test(String(r[6])))) continue;   // 📦 이어 담기 (여러 날)
    }

    const 업체 = String(r[3]);
    const 상태 = String(r[6]);

    if (상태 === '보냄' || 상태 === '보냄(실패)') {
      if (!보냄[업체]) 보냄[업체] = rowHHMM_(r[0]);
      if (줄날짜 === date) {   // 📨 26-10-25 업체에 실제로 간 문자 품목 (품목 칸 = 문자 전문 · 둘째 줄부터 품목)
        const 줄들 = String(r[4] || '').split('\n');
        const 품목글 = 문자품목글_(r[4]);
        보낸내용.push({ supplier: 업체, at: rowHHMM_(r[0]), failed: 상태 === '보냄(실패)', items: 품목글.split(',').map(function (x) { return x.trim(); }).filter(Boolean) });
      }
      continue;
    }
    // 🕗 [26-10-06] 예약 — 앱의 업체 줄에 「10/06 20:30 발송 예약」으로 보입니다. 나가면 「보냄」 줄이 이깁니다
    if (상태 === '예약') {
      if (!보냄[업체]) 보냄[업체] = String(r[5] || '').replace(' 발송', '') + ' 예약';
      continue;
    }
    if (상태 === '예약(합침)' || 상태 === '예약보냄') continue;
    if (상태 === '가져갈알림' || 상태 === '가져갈알림(실패)') {
      if (!알림[업체]) 알림[업체] = rowHHMM_(r[0]);
      continue;
    }
    // ⚠️ [v4.0] 「발주 넣으세요」 알림 기록. 품목이 아니므로 목록에는 안 넣습니다.
    //    업체 칸에 알림 이름(미락/나머지)이 들어 있습니다.
    if (상태 === '알림' || 상태 === '알림(실패)') {
      const h = rowHHMM_(r[0]);                      // 'HH:MM'
      if (h) {
        const hh = parseInt(h.slice(0, 2), 10);
        const 분 = (hh < BIZ_DAY_START_HOUR ? hh + 24 : hh) * 60 + parseInt(h.slice(3), 10);
        if (발주알림[업체] === undefined) 발주알림[업체] = 분;
        else 발주알림두번[업체] = true;               // 두 번째 줄이 있으면 이미 두 번 알린 것
      }
      continue;
    }

    // ══════════════════════════════════════════════════════
    //  [v5.0] 품목 줄 — 업체:품목 으로만 봅니다. 출처는 안 나눕니다
    //
    //  ⚠️ v4.0 까지는 키에 출처(src)를 넣었습니다.
    //     마감체크 네 곳(gl1·gl3·gl5·gr2)에서 온 대파를 각각 세려던 것이었는데,
    //     발주앱에서 직접 체크한 대파(출처 빔)와 섞이면서 5+1+13=19 가 될 판이었습니다.
    //     이제 합계만 맞으면 되므로 한 품목으로 봅니다.
    //
    //  뒤에서부터 보다가
    //    '정함'(set) 을 만나면 그 값으로 확정하고 더 안 봅니다
    //    '끔'  을 만나면 그 품목은 꺼진 것입니다
    //    '담김'(add) 은 확정 전까지 계속 더합니다
    //    '뺌'  을 만나면 그 품목을 뺍니다
    // ══════════════════════════════════════════════════════
    const 키 = 업체 + ':' + String(r[4]);
    if (본것[키]) continue;               // 이미 확정된 품목입니다
    if (상태 === '흡수') continue;         // ⚠️ v4.0 유산 — 무시합니다

    // ⚠️ '끔' 은 그 시점까지만 지웁니다.
    //    껐다가 다시 담은 것(더 나중 줄)은 살아야 합니다.
    //    뒤에서부터 보므로, 여기 올 때 더한것 에 있는 것이 곧 「끈 뒤에 담긴 것」입니다.
    if (상태 === '끔' || 상태 === '뺌') {
      본것[키] = true;
      if (더했나[키]) 합계[키] = 출처합_(더한것[키]);   // 끈 뒤에 다시 담겼습니다
      else 계속[키] = false;
      continue;
    }

    if (상태 === '정함') {
      본것[키] = true;                     // 여기서 멈춥니다. 사람이 정한 값입니다
      const n = parseFloat(r[5]);
      const 앞 = 출처합_(더한것[키]);        // 확정 뒤에 온 add 들
      합계[키] = ((isFinite(n) && n > 0) ? n : 0) + 앞;
      정보[키] = { supplier: 업체, item: String(r[4]), at: rowHHMM_(r[0]),
                   device: String(r[7] || ''), phone: '' };
      continue;
    }

    if (상태 === '담김') {
      if (계속[키] === false) continue;    // 이미 꺼진 품목입니다
      // ══════════════════════════════════════════════════
      //  ⚠️ 출처별로 마지막 값만 셉니다   2026-09-27
      //
      //  사장님 질문: 「a가 마감체크에서 대파 1을 넣고, b도 대파 1을 넣으면 몇 개?」
      //
      //    같은 자리(gl1)를 둘이 누른 것   →  같은 대파입니다. 1이어야 합니다
      //    다른 자리(gl1·gl3)를 누른 것    →  각각 필요합니다. 2가 맞습니다
      //
      //  ⚠️ v5.0 처음에는 출처를 통째로 버려서 둘 다 2가 됐습니다.
      //     버릴 것은 「마감체크 출처 vs 발주앱 체크」의 구분이었지,
      //     「마감체크 자리끼리」의 구분이 아니었습니다.
      //
      //  뒤에서부터 보므로 출처마다 처음 만난 줄이 곧 마지막 값입니다.
      // ══════════════════════════════════════════════════
      const 출처 = String(r[8] || '');
      if (!더한것[키]) 더한것[키] = {};
      if (더한것[키][출처] === undefined) {
        const n = parseFloat(r[5]);
        더한것[키][출처] = (isFinite(n) && n > 0) ? n : 0;
      }
      더했나[키] = true;
      if (!정보[키]) {
        정보[키] = { supplier: 업체, item: String(r[4]), at: rowHHMM_(r[0]),
                     device: String(r[7] || ''), phone: '' };
      }
    }
  }

  // 확정이 안 된 품목은 출처별 값을 합한 것이 곧 합계입니다
  Object.keys(더했나).forEach(function (키) {
    if (합계[키] === undefined && 계속[키] !== false) 합계[키] = 출처합_(더한것[키]);
  });

  Object.keys(합계).forEach(function (키) {
    const i = 정보[키];
    if (!i) return;
    담긴것.push({ supplier: i.supplier, item: i.item,
                  qty: 합계[키] > 0 ? String(합계[키]) : '',
                  at: i.at, device: i.device, src: '' });
  });

  담긴것.reverse();   // 담은 순서대로
  const 주류 = 주류상태_(date);
  if (주류.sent && !보냄['주류']) 보냄['주류'] = 주류.sent;
  let 예약목록 = []; try { 예약목록 = 대기예약_(''); } catch (e) {}
  /* 📦 26-10-25 사장님 「토요일 저녁에 발주를 넣으면 저장돼 있는 상태로 일요일 발주에 같이 나가게 … 일요일 저녁 발주 전에도 확인 가능하게」
     이어 온 업체의 어제 바구니를 그대로 (어제 날짜로 getCart → 이어 담기 안 함 · 같은 합치기 규칙) */
  const 이어온품목 = {};
  if (Object.keys(이어).length) try {
    const 지난날들 = {}; Object.keys(이어날).forEach(function (u) { Object.keys(이어날[u]).forEach(function (g) { 지난날들[g] = true; }); });
    Object.keys(지난날들).sort().forEach(function (g) { getCart(g).items.forEach(function (it) { if (이어날[it.supplier] && 이어날[it.supplier][g]) (이어온품목[it.supplier] = 이어온품목[it.supplier] || []).push(it.item + (it.qty ? ' ' + it.qty : '')); }); });
  } catch (e) {}
  /* ⏰ 26-10-18 01시 일괄 발송 대상 — 담겼는데 안 나간 업체 (주류는 따로 · 내일 업체가 쉬어 이어 담길 업체는 뺌)
     사장님 「콩나물을 담아 놓고 발주 안 하는 경우 … 00시 30분에 알림 · 01시에 일괄적으로 그냥 주문 보내 줘」 */
  const 일괄 = [];
  if (date === formatDate(biz)) {
    const 내일 = new Date(biz); 내일.setDate(내일.getDate() + 1);
    const 업체들 = {}; 담긴것.forEach(function (it) { if (it.supplier !== '주류' && CART_SKIP.indexOf(it.supplier) < 0 && !보냄[it.supplier]) 업체들[it.supplier] = true; });
    /* 🥬 26-12-26 사장님 「22시 한 번만 · 자동으로 안 보냄」 → 미락은 01시 일괄에서 뺌 (22:30 마감이라 01시는 늦음) · 안 보낸 것은 다음 날 바구니로 (위 이어 담기)
       🔴 내일이 우리 휴무(월요일)면 그대로 넣음 — 그건 발송이 아니라 화 20:30 예약이 됨. 빼면 수요일 납품이 빠짐 */
    Object.keys(업체들).forEach(function (u) { try { if (자동안함_.indexOf(u) >= 0 && !우리쉬나_(내일)) return; } catch (e) {} try { if (우리쉬나_(내일) || 같은날_(받을날_(biz, u), 내일)) 일괄.push(u); } catch (e) { 일괄.push(u); } });
  }
  return { ok: true, date: date, items: 담긴것, sent: 보냄, liquor: 주류,
           notified: 알림, alerted: 발주알림, alertedTwice: 발주알림두번,
           deadlines: cartDeadlines_(biz),
           auto01: 일괄, carried: Object.keys(이어), carriedItems: 이어온품목, sentDetail: 보낸내용.reverse(),
           reserved: 예약목록.map(function (x) { return { supplier: x.supplier, when: x.when, items: x.items.map(function (i) { return { item: i.item, qty: i.qty || '' }; }) }; }) };
}

// ══════════════════════════════════════════════════════════
//  [v5.0] 체크를 서버에 둡니다   2026-09-27
//
//  ⚠️ 왜 또 바꿨나 — v4.0 을 쓰자마자 나온 문제
//    「흡수」는 먼저 연 폰이 바구니를 독점했습니다.
//      a폰이 열면 → 가져가고 바구니를 비움 → b폰은 빈손
//    그리고 체크 자체(ST)는 여전히 localStorage 라 폰끼리 안 보였습니다.
//      a폰에서 사장님 체크, b폰에서 네이버 체크 → 서로 모름
//
//  ⚠️ 뿌리는 늘 같습니다 — 같은 것을 두 곳에 두었습니다.
//     체크(폰)와 바구니(서버)를 하나로 합칩니다. 바구니가 유일한 진실입니다.
//
//  두 가지 쓰기가 있습니다
//    cart_add   더하기   마감체크 🛒 가 씁니다. 대파 5 담고 1 더 담으면 6
//    cart_set   확정     발주앱에서 사람이 숫자를 정한 것. 앞의 것을 대체합니다
//
//  읽을 때 (getCart)
//    품목마다 뒤에서부터 봅니다.
//    'set' 을 만나면 그 값에서 멈추고, 그 뒤에 온 'add' 들만 더합니다.
//      add 5, add 1        → 6
//      add 5, add 1, set 13 → 13        사람이 정한 값이 이깁니다
//      add 5, set 13, add 2 → 15        그 뒤에 새로 필요해진 것만 더합니다
// ══════════════════════════════════════════════════════════
function cartSet(data) {
  return cartLock_(function () {
    const items = data.items || [];
    if (!items.length) return jsonResponse({ ok: false, message: '정할 것이 없습니다' });

    const now = new Date();
    const biz = getBusinessDate(now);
    const 지점 = (typeof BRANCH !== 'undefined') ? BRANCH : '백석점';
    const rows = [];

    items.forEach(function (it) {
      const 업체 = String(it.supplier || '');
      if (!업체 || CART_SKIP.indexOf(업체) >= 0) return;   // 주류는 바구니를 안 씁니다
      rows.push([now, formatDate(biz), 지점, 업체, String(it.item || ''),
                 String(it.qty === undefined || it.qty === null ? '' : it.qty),
                 it.off ? '끔' : '정함',              // ⚠️ 체크를 끈 것도 기록입니다
                 String(data.device || ''), '']);
    });

    if (rows.length) {
      const sheet = getCartSheet_();
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 9).setValues(rows);
    }
    return jsonResponse({ ok: true, set: rows.length });
  });
}

// ══════════════════════════════════════════════════════════
//  [v4.0] 흡수 — ⚠️ v5.0 부터 쓰지 않습니다
//
//  옛 화면이 캐시된 폰이 부를 수 있어 남겨둡니다.
//  ⚠️ 새로 부르지 마십시오. 먼저 연 폰이 바구니를 독점합니다.
//
//  발주앱을 열면 바구니에 있는 것을 화면 체크로 옮깁니다.
//  ⚠️ 옮긴 줄은 '흡수' 로 표시해 바구니에서 뺍니다.
//     안 그러면 화면과 바구니에 같은 것이 둘 다 남아 두 배로 나갑니다.
//
//  ⚠️ 같은 품목은 출처가 달라도 합칩니다 — 그건 화면 쪽에서 합니다.
//     여기서는 「가져갔다」는 사실만 기록합니다.
// ══════════════════════════════════════════════════════════
function cartAbsorb(data) {
  return cartLock_(function () {
    const now  = new Date();
    const biz  = getBusinessDate(now);
    const 오늘  = formatDate(biz);
    const cart = getCart(오늘);

    if (!cart.items.length) return jsonResponse({ ok: true, absorbed: 0, items: [] });

    // 주류는 바구니를 안 쓰므로 여기 올 일이 없지만, 혹시 섞이면 남겨둡니다
    const 가져갈것 = cart.items.filter(function (it) {
      return CART_SKIP.indexOf(it.supplier) < 0;
    });
    if (!가져갈것.length) return jsonResponse({ ok: true, absorbed: 0, items: [] });

    const sheet = getCartSheet_();
    const rows = 가져갈것.map(function (it) {
      return [now, 오늘, '백석점', it.supplier, it.item, it.qty,
              '흡수', String(data.device || ''), it.src];
    });
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 9).setValues(rows);

    console.log('바구니 흡수: ' + rows.length + '건 → ' + String(data.device || ''));
    return jsonResponse({ ok: true, absorbed: rows.length, items: 가져갈것 });
  });
}

// ══════════════════════════════════════════════════════════
//  [v4.0] 사람이 보내기   2026-09-27
//
//  ⚠️ 시간 제한이 없습니다. 사장님: 「굳이 업체별로 시간 제한을 둘 필요 없을 것 같아」
//  ⚠️ 화면이 보내준 목록을 그대로 믿습니다. 사람이 보고 확정한 것이기 때문입니다.
//     자동 발송 때와 달리 바구니를 다시 읽어 합치지 않습니다 — 그러면 또 두 배가 됩니다.
// ══════════════════════════════════════════════════════════
/**
 * 🔒 같은 발주가 방금 나갔나 (2026-10-01)
 *
 *   🔴 왜 필요한가
 *     v5.0 부터 두 폰이 **같은 바구니**를 봅니다.
 *     a폰과 b폰이 각자 「발주하기」를 누르면 문자가 두 통 나갑니다.
 *     화면의 버튼 잠금은 그 폰에만 걸립니다. 서버가 막아야 합니다.
 *     ⚠️ 26-09-17 원당 주류 6통 사고가 이 모양이었습니다.
 *        그때 손익에도 6줄이 들어가 100만원이 틀어졌습니다.
 *
 *   ⚠️ 완전히 막지는 않습니다. **같은 내용**이 10분 안에 또 올 때만 거릅니다.
 *      빠진 것을 추가로 보내는 것은 내용이 다르므로 그대로 나갑니다.
 */
/* ✉️ 26-12-26 사장님 「써보니까 텍스트가 적어야 좋아. [백석] 품목1, 품목2 ~~ · 추가시에는 [백석추가] 품목3 더 추가하겠습니다.」
   🔴 업체 문자는 여기 한 곳에서만 만듦 (주류도 · 앱이 보낸 글은 안 씀)
   🔴 이 글을 다시 읽는 곳(brief · getCart sentDetail · 방금보냈나_)은 전부 문자품목글_ 로 — 꼬리말이 품목 이름에 붙으면 조용히 틀림 */
const 추가꼬리_ = ' 더 추가하겠습니다.';
function 업체문자_(품목들, 추가) {
  const 머리 = 추가 ? '[백석추가]' : '[백석]', 글 = 품목들.join(', ') + (추가 ? 추가꼬리_ : '');
  const channel = getByteLen(머리 + ' ' + 글) > CONFIG.FOOD.SMS_MAX_BYTES ? 'LMS' : 'SMS';
  return { 제목: 머리, channel: channel, body: channel === 'LMS' ? 글 : 머리 + ' ' + 글 };   // LMS 는 머리글이 제목으로
}
function 문자품목글_(v) {
  let s = String(v || ''); const 줄들 = s.split('\n');
  s = (줄들.length > 1 && /^\s*\[/.test(줄들[0]) ? 줄들.slice(1).join(' ') : 줄들.join(' ')).replace(/^\s*\[[^\]]*\]\s*/, '').trim();
  return s.slice(-추가꼬리_.trim().length) === 추가꼬리_.trim() ? s.slice(0, -추가꼬리_.trim().length).trim() : s;
}
// 그 영업일에 이 업체로 문자가 **실제로 나간** 적이 있나 (실패한 것은 아님)
function 오늘나갔나_(오늘, 업체) {
  try {
    const sheet = getCartSheet_(), last = sheet.getLastRow(); if (last < 2) return false;
    const n = Math.min(600, last - 1), v = sheet.getRange(last - n + 1, 1, n, 7).getValues();
    return v.some(function (x) { return String(x[6]) === '보냄' && String(x[3]).trim() === 업체 && ((x[1] instanceof Date) ? formatDate(x[1]) : String(x[1]).trim()) === 오늘; });
  } catch (e) { console.log('오늘나갔나_ 못 봄(첫 발주로 봄): ' + e.message); return false; }
}
function 방금보냈나_(오늘, 업체, body) {
  try {
    const sheet = getCartSheet_();
    const last = sheet.getLastRow();
    if (last < 2) return false;
    const n = Math.min(300, last - 1);
    const v = sheet.getRange(last - n + 1, 1, n, 7).getValues();
    const 지금 = Date.now();
    const 비교 = 문자품목글_(body).replace(/\s+/g, '');   // 품목만 비교 — 두 번째는 「추가」 글이라 전체를 비교하면 두 번 나감
    for (let i = v.length - 1; i >= 0; i--) {
      if (String(v[i][6] || '').indexOf('보냄') !== 0) continue;
      if (String(v[i][1]).trim() !== 오늘) continue;
      if (String(v[i][3]).trim() !== 업체) continue;
      if (문자품목글_(v[i][4]).replace(/\s+/g, '') !== 비교) continue;
      if (String(v[i][6]) === '보냄(실패)' && PropertiesService.getScriptProperties().getProperty('문자거절_' + 업체) === 비교) return false;   // 🔓 26-12-29 문자 회사가 거절한 것 = 확실히 안 감 → 사람이 다시 누르면 보냄 (답을 못 받은 것은 계속 막음)
      const t = v[i][0];
      if (!(t instanceof Date)) continue;
      const 지난ms = 지금 - t.getTime();
      if (지난ms >= 0 && 지난ms < 10 * 60 * 1000) return true;
    }
  } catch (e) { console.log('방금보냈나_ 확인 실패(계속 진행): ' + e.message); }
  return false;
}

function cartSend(data) {
  // 🔒 두 폰이 동시에 눌러도 한 번에 하나씩만 들어옵니다.
  //    먼저 들어온 쪽이 「보냄」을 남기면, 뒤에 들어온 쪽은 방금보냈나_ 에 걸립니다.
  const lock = LockService.getScriptLock();
  try { lock.waitLock(25000); } catch (e) { console.log('잠금 실패(계속 진행): ' + e.message); }
  try {
    return cartSend_(data);
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function cartSend_(data) {
  const items = data.items || [];
  if (!items.length) return jsonResponse({ ok: false, message: '보낼 것이 없습니다' });

  const now = new Date();
  const biz = getBusinessDate(now);
  const 오늘 = formatDate(biz);

  // 업체별로 묶습니다
  const 업체별 = {};
  let   순서   = [];
  items.forEach(function (it) {
    const 업체 = String(it.supplier || '');
    if (!업체) return;
    if (!업체별[업체]) { 업체별[업체] = []; 순서.push(업체); }
    업체별[업체].push(it);
  });

  const 결과 = [];
  const 실패 = [];
  const 요약 = [];

  // 🔴 월요일 14시 뒤 ~ 화요일 20:30 전에 누른 발주는 화요일 20:30 에 나갑니다 (26-10-06)
  //    사장님: 「월요일 20시이고 시키면 화요일 휴무이기 때문에 화요일 20:30분에 발주가 되게끔
  //            설정해놨는데, 시키자마자 바로 발주가 가졌어」
  //    ⚠️ 26-09-27 「발주하기」를 이 길(cart_send)로 바꾸면서 옛 길(handleFoodOrder)의
  //       화요일 예약을 안 옮겼습니다. 9/25 에 휴무를 빠뜨린 것과 같은 실수를 또 했습니다.
  //    ⚠️ 기준은 직원앱 isDelayed() 와 같습니다 — 화면 안내문과 서버가 어긋나면 안 됩니다
  // 📅 26-10-07 업체마다 따로 — 미락만 쉬면 미락만 예약, 나머지는 바로 (위 발주예약시각_)
  //    ⚠️ 화요일예약시각_ 은 이제 안 씁니다 (월·화만 보던 것). 지우지 않고 둡니다
  const 예약된 = [];
  순서 = 순서.filter(function (업체) {
    let 때 = 발주예약시각_(now, 업체);
    if (때 === '보류') {   // 26-11-15 보낼 날이 영업일 — 지금 안 보내고 바구니에 둠 (그날 바구니로 넘어감)
      예약된.push({ supplier: 업체, ok: true, held: true, at: '보낼 날 바구니로' });
      console.log('⏸ 보류 (보낼 날 바구니로): ' + 업체);
      return false;
    }
    // 📦 26-10-18 사장님 「지금 17시에 넣으면 다시 모아 두었다가 22시에 나가는 시스템인 거지?」 → 그렇게 함
    //    받을 날이 같은 예약이 아직 안 나갔으면 바로 보내지 않고 그 예약에 합쳐 같은 시각(22:00)에 한 통
    if (!때) try {
      const 받키 = Utilities.formatDate(받을날_(biz, 업체), 'Asia/Seoul', 'yyyy-MM-dd');
      const 같은 = 대기예약_(업체).filter(function (x) { return x.받을날 === 받키; })[0];
      if (같은) 때 = new Date(같은.at);
    } catch (e) { console.log('예약 찾기 못 함(바로 보냄): ' + e.message); }
    if (!때) return true;
    예약하기_(업체, 업체별[업체], 오늘, biz, String(data.device || ''), 때);
    예약된.push({ supplier: 업체, ok: true, scheduled: true, at: 때글_(때) });
    return false;
  });
  if (예약된.length) console.log('🕗 예약: ' + 예약된.map(function (x) { return x.supplier + ' ' + x.at; }).join(', '));
  if (!순서.length) return jsonResponse({ ok: true, status: 'scheduled', results: 예약된 });

  const 건너뜀 = [];
  순서.forEach(function (업체) {
    // 📦 26-10-18 받을 날이 같은 예약이 남아 있으면 지금 것에 합쳐 한 통으로 (예약 줄은 「예약(합침)」 · 지우지 않음)
    try {
      const 받키 = Utilities.formatDate(받을날_(biz, 업체), 'Asia/Seoul', 'yyyy-MM-dd');
      대기예약_(업체).filter(function (x) { return x.받을날 === 받키; }).forEach(function (x) {
        업체별[업체] = x.items.concat(업체별[업체]);
        getCartSheet_().getRange(x.row, 7).setValue('예약(합침)');
        console.log('📦 예약 합침: ' + 업체 + ' ' + x.when);
      });
    } catch (e) { console.log('예약 합치기 못 함(그대로 보냄): ' + e.message); }
    const r = sendCartFor_(업체, 업체별[업체], 오늘, biz, String(data.device || ''));
    결과.push({ supplier: 업체, ok: r.ok, skipped: !!r.skipped });
    if (!r.ok) 실패.push(업체 + ': ' + (r.message || '알 수 없음'));
    else if (r.skipped) 건너뜀.push(업체);     // 🔒 같은 발주가 방금 나간 것
    else 요약.push(r.body);
  });

  // ── 사장님께 카톡 요약 (사장님 요청 2026-09-27) ──
  //    ⚠️ 문자가 진짜 나간 것만 넣습니다. 실패한 것을 「보냈다」고 하면 안 됩니다.
  //    ⚠️ 건너뛴 것도 넣지 않습니다. 그건 이미 앞서 보고된 것입니다.
  if (요약.length) 사장님요약_(오늘, 요약, 실패);
  if (건너뜀.length) console.log('♻️ 같은 발주라 건너뜀: ' + 건너뜀.join(', '));

  return jsonResponse({ ok: !실패.length, results: 결과.concat(예약된), failed: 실패, skipped: 건너뜀 });
}

// ══════════════════════════════════════════════════════════
//  🕗 화요일 20:30 예약 (26-10-06)
//
//  언제 예약하나 — 직원앱 isDelayed() 와 같습니다
//    영업일 월요일 14시 뒤   (화요일 새벽 00:35 도 월요일 영업분입니다)
//    영업일 화요일 20:30 전  (가게는 쉬지만 수요일 납품 발주를 넣는 날)
//    ⚠️ 월요일 14시 전은 바로 나갑니다 — 그날 업체가 화요일 아침 납품을 해 줄 수 있어서
//
//  어떻게 남기나 — 바구니 시트에 「예약」 줄
//    F칸 = 보낼 시각(글자)  ·  I칸 = {biz, at, items} JSON
//    5분마다 도는 sendCartDue 가 시각이 지난 「예약」을 보내고 「예약보냄」으로 바꿉니다
//    ⚠️ 일회성 트리거를 안 씁니다. 만들다 실패하면 그날 발주가 통째로 빠집니다 (sendCartDue 설명 참고)
//
//  같은 업체를 또 누르면 앞 예약에 합칩니다 → 화요일에 문자 한 통
// ══════════════════════════════════════════════════════════
function 화요일예약시각_(now) {
  const bizDate = getBusinessDate(now);
  const 요일 = bizDate.getDay();
  const 시 = getBusinessHour(now) + now.getMinutes() / 60;
  let 화요일;
  if (요일 === 1 && 시 >= 14) { 화요일 = new Date(bizDate); 화요일.setDate(화요일.getDate() + 1); }
  else if (요일 === 2 && 시 < 20.5) { 화요일 = new Date(bizDate); }
  else return null;
  화요일.setHours(20, 30, 0, 0);
  return 화요일.getTime() > now.getTime() ? 화요일 : null;
}

// ══════════════════════════════════════════════════════════
//  📅 업체·가게 휴무 반영 예약 (26-10-07)
//
//  사장님 「절대적인 조건」:
//    「휴무일이 있으면 휴무일이 끝나 다음날 영업날에 발주를 받게끔 영업일 전날에 발주가 들어가져야 함」
//    「미락업체가 만약 월요일 휴무다 > 일,월,화 발주받지않음 > 수요일 정상영업이기에 화요일 20:30분에 발주연락」
//
//  받을날_ = 「우리도 열고 그 업체도 여는」 첫날 (정기휴무 + 시트 「휴무일」 임시휴무)
//    받을날이 내일이면           → 바로 (평소)
//    받을날이 더 뒤면             → 받을날 전날 20:30
//    오늘 가게가 쉬는 날(화) 낮   → 오늘 20:30 (예전 그대로)
//    월요일 14시 전 · 수요일 받음  → 바로 (예전 그대로 · 직원앱 안내문과 같음)
//  ⚠️ 예약 시각이 이미 지났으면 바로
// ══════════════════════════════════════════════════════════
function 같은날_(a, b) { return formatDate(a) === formatDate(b); }
function 발주예약시각_(now, 업체) {
  const biz = getBusinessDate(now);
  const 시 = getBusinessHour(now) + now.getMinutes() / 60;
  const 다음 = new Date(biz); 다음.setDate(다음.getDate() + 1);
  const 받 = 받을날_(biz, 업체);
  if (우리쉬나_(biz) && 같은날_(받, 다음)) {
    const 오늘저녁 = new Date(biz); 오늘저녁.setHours(20, 30, 0, 0);   // 26-10-18 「22시로」 → 같은 날 「이전처럼 화요일 20시 30분」으로 되돌림
    return 오늘저녁.getTime() > now.getTime() ? 오늘저녁 : null;
  }
  if (같은날_(받, 다음)) return null;
  const 모레 = new Date(biz); 모레.setDate(모레.getDate() + 2);
  if (biz.getDay() === 1 && 시 < 14 && 같은날_(받, 모레)) return null;
  /* 🔴 26-10-18 사장님 「식자재 발주 예약은 다음날 쉬는 날이 껴 있는 경우에만 · 화요일 같은 경우 매장에 아무도 없으니까 …
        토·일 같은 경우는 토요일 담은 식자재는 일요일까지 유효하게끔만」
     → 사이에 「우리 가게 휴무」나 「업체 임시휴무(직원앱에서 넣은 것)」가 낄 때만 예약
       업체 정기휴무만 낀 것(미락 일요일)은 예약하지 않음 — 토요일에 담은 것이 일요일 바구니에 남음 (getCart 이어 담기) */
  /* 🔴 26-11-15 사장님 「휴무일이고 다음날 정상근무일 때만 20:30 으로 보내게끔 한 거는 맞아.
        단 지금이 일요일이고 20시일 경우 토요일부터 모으고 일요일에도 올렸던 품목들이 20:30 분에 보내지면 안 됨. 이 경우 평소처럼」
        「20:30 으로 보내게끔 한 이유: 보내는 날이 가게 운영이 안 되고 있기에 더 이상 추가될 것이 없음 · 일요일의 경우 정상근무 중 … 더 추가해야 할 것들이 남아 있음」
     → 보낼 날(받을 날 전날)이 **우리 가게 쉬는 날**이면 그날 20:30 예약 (옛 그대로)
       보낼 날이 **영업일**이면 지금 안 보내고 바구니에 둠('보류') → 그날 바구니로 넘어가(이어 담기) 그날 밤 평소처럼 직원이 보냄
     ⚠️ 26-10-18 「임시휴무가 끼면 예약」 → 바뀜 (11/8 일요일 20:30 에 토·일 것이 예약으로 나갔던 일) */
  const 보낼 = new Date(받); 보낼.setDate(보낼.getDate() - 1);
  if (!우리쉬나_(보낼)) return '보류';
  보낼.setHours(20, 30, 0, 0);
  return 보낼.getTime() > now.getTime() ? 보낼 : null;
}
/* 📦 아직 안 나간 예약 (26-10-18) — 받을 날이 같은 지금 발주에 합치고 · 직원앱에 「이미 예약된 것」으로 보여 줌
   사장님: 「토요일에 미리보기 해서 보냈던 품목을 알 수가 없으니 중복으로 체크할 것 같음 … 다음날 영업일에 맞춰 발주를 모아둘 때 확인할 수 있게」
   받을 날 = 보낼 시각(전날 20:30)의 다음 날 */
function 대기예약_(업체) {
  const sheet = getCartSheet_(), last = sheet.getLastRow(), out = [];
  if (last < 2) return out;
  const from = Math.max(2, last - 600 + 1), v = sheet.getRange(from, 1, last - from + 1, 9).getValues(), now = Date.now();
  v.forEach(function (r, i) {
    if (String(r[6]) !== '예약' || (업체 && String(r[3]) !== 업체)) return;
    let j; try { j = JSON.parse(String(r[8])); } catch (e) { return; }
    if (!j || !(j.at > now)) return;
    const 받 = new Date(j.at); 받.setDate(받.getDate() + 1);
    out.push({ row: from + i, supplier: String(r[3]), when: String(r[5] || '').replace(' 발송', ''), at: j.at,
               받을날: Utilities.formatDate(받, 'Asia/Seoul', 'yyyy-MM-dd'), items: j.items || [] });
  });
  return out;
}
/* ⏰ 01시 일괄 발송 (26-10-18) — 5분마다 sendCartDue 가 부름 · 01:00~01:59 에 영업일마다 한 번 (스크립트 속성 표시)
   cartSend_ 를 그대로 태움 → 가게 휴무 전날(월요일)이면 그 길에서 화요일 20:30 예약으로 감
   ⚠️ 미락은 22:30 마감이라 01시에 나가면 사장님이 직접 01시에 보낸 것과 같음 (다음 납품일이 하루 밀릴 수 있음) */
function 일괄발송01_(now) {
  if (now.getHours() !== 1) return;
  const biz = getBusinessDate(now), 오늘 = formatDate(biz), 표 = 'AUTO01_' + 오늘;
  const P = PropertiesService.getScriptProperties();
  if (P.getProperty(표)) return;
  P.setProperty(표, String(now.getTime()));   // ⚠️ 먼저 표시 — 5분 뒤 다시 돌아도 두 번 안 나감
  const cart = getCart(오늘), 대상 = cart.auto01 || [];
  const items = cart.items.filter(function (it) { return 대상.indexOf(it.supplier) >= 0; });
  if (!items.length) return;
  console.log('⏰ 01시 일괄: ' + 대상.join(', '));
  cartSend_({ items: items, device: '01시 일괄' });
}
function 때글_(d) {
  return (d.getMonth() + 1) + '/' + d.getDate() + '(' + ['일','월','화','수','목','금','토'][d.getDay()] + ') ' +
         String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function 예약하기_(업체, items, 오늘, biz, device, 때) {
  cartLock_(function () {
    const sheet = getCartSheet_();
    let 모두 = items.slice();
    // 같은 날 · 같은 업체의 아직 안 나간 예약이 있으면 합칩니다
    const last = sheet.getLastRow();
    if (last >= 2) {
      const from = Math.max(2, last - 600 + 1);
      const v = sheet.getRange(from, 1, last - from + 1, 9).getValues();
      v.forEach(function (r, i) {
        // 🔁 26-10-18 같은 「날」이 아니라 같은 「보낼 시각」이면 합칩니다
        //    사장님: 토요일 21시 예약 + 일요일에 또 넣으면 → 둘 다 일요일 20:30 (월요일 받음) 인데 따로 나가던 것
        if (String(r[3]) !== 업체 || String(r[6]) !== '예약') return;
        let j0; try { j0 = JSON.parse(String(r[8])); } catch (e) { return; }
        if (!j0 || j0.at !== 때.getTime()) return;
        모두 = (j0.items || []).concat(모두);
        sheet.getRange(from + i, 7).setValue('예약(합침)');      // ⚠️ 지우지 않습니다
      });
    }
    /* 🧮 26-11-08 사장님 「토요일에 부추 3, 일요일에 부추 2 → 총합 5로 나오면 되는데 각각 기록되어 있음」
       ⚠️ 문자는 원래 sendCartFor_ 가 같은 품목을 더해서 「부추 5」로 나감 — 시트 기록 칸만 「부추 3, …, 부추 2」 였음
       → 기록 칸도 문자와 같은 셈으로 (같은 이름은 수량 더함 · 수량 없는 것은 이름만) */
    const 합 = {}, 순서 = [];
    모두.forEach(function (it) { if (합[it.item] === undefined) { 합[it.item] = 0; 순서.push(it.item); } const n = parseFloat(it.qty); 합[it.item] += (isFinite(n) && n > 0) ? n : 0; });
    const 글 = 순서.map(function (이름) { return 합[이름] > 0 ? 이름 + ' ' + 합[이름] : 이름; }).join(', ');
    sheet.appendRow([new Date(), 오늘, '백석점', 업체, 글,
                     때글_(때) + ' 발송',
                     '예약', device || '', JSON.stringify({ biz: biz.getTime(), at: 때.getTime(), items: 모두 })]);
  });
}

// 5분마다 sendCartDue 가 부릅니다. 시각이 지난 예약을 보냅니다
function 예약보내기_(now) {
  const sheet = getCartSheet_();
  const last = sheet.getLastRow();
  if (last < 2) return;
  const from = Math.max(2, last - 600 + 1);
  const v = sheet.getRange(from, 1, last - from + 1, 9).getValues();
  const 할것 = [];
  cartLock_(function () {
    v.forEach(function (r, i) {
      if (String(r[6]) !== '예약') return;
      let j; try { j = JSON.parse(String(r[8])); } catch (e) { return; }
      if (!j || !(j.at <= now.getTime())) return;
      // ⚠️ 보내기 전에 먼저 바꿉니다. 문자가 오래 걸려 다음 5분과 겹쳐도 두 번 안 나갑니다
      sheet.getRange(from + i, 7).setValue('예약보냄');
      할것.push({ 업체: String(r[3]), 오늘: (r[1] instanceof Date) ? formatDate(r[1]) : String(r[1]),
                 biz: new Date(j.biz), items: j.items || [], device: String(r[7] || '') });
    });
  });
  if (!할것.length) return;
  const 요약 = [], 실패 = [];
  할것.forEach(function (x) {
    const r = sendCartFor_(x.업체, x.items, x.오늘, x.biz, (x.device || 'server') + ' 예약');
    if (!r.ok) 실패.push(x.업체 + ': ' + (r.message || '알 수 없음'));
    else if (!r.skipped) 요약.push(r.body);
  });
  if (요약.length) 사장님요약_(할것[0].오늘, 요약, 실패);
  console.log('🕗 예약 발송: ' + 할것.map(function (x) { return x.업체; }).join(', '));
}

// ── 사장님께 「오늘 무엇이 나갔나」 ───────────────────────
//
//  사장님 말: 「문자가 솔라피를 통해 정확히 보내졌으면 이를 다 정리해서
//              몇월 몇일 발주목록을 정리한 것들이 카톡으로 오게끔」
//
//  ⚠️ 알림톡 템플릿(ORDER_REPORT)은 고기 발주용 변수를 요구합니다.
//     식자재에는 안 맞아서 LMS 로 보냅니다. 「가져갈 것」 알림이 쓰는 길과 같습니다.
// 🔕 26-10-06 사장님: 「발주완료문자가 … 마지막으로 정리용으로 전체 문자가 다오는데 이제 이거 없애주고
//    차라리 통합앱에 나오게끔해줘 … 그럼 문자 필요없음」 → 매장앱 「어제 보낸 발주」(brief sentOrders)
//    ⚠️ 지우지 않고 끕니다. 다시 받고 싶으면 true
//    ⚠️ 발송 **실패** 알림(alertFailure · 메일)은 따로라 그대로 옵니다
const OWNER_SUMMARY_SMS = false;
function 사장님요약_(오늘, 보낸것들, 실패) {
  if (!OWNER_SUMMARY_SMS) { console.log('🔕 사장님 요약 문자 꺼짐 — ' + 보낸것들.length + '건'); return; }
  try {
    // ⚠️ 제목을 따로 줍니다. 안 그러면 본문 앞부분이 잘려 제목이 됩니다 (26-09-29)
    const 제목 = '백석점 발주 완료 ' + 오늘;
    let body = 보낸것들.join('\n\n');
    if (실패.length) body += '\n\n[실패] ' + 실패.join(' / ');
    const channel = getByteLen(body) > CONFIG.FOOD.SMS_MAX_BYTES ? 'LMS' : 'SMS';
    const r = sendFoodSms(CART_ALERT_PHONE,
                          (channel === 'LMS') ? body : ('[' + 제목 + '] ' + body),
                          channel, 제목);
    if (!r.ok) console.log('사장님 요약 실패: ' + (r.message || ''));
  } catch (err) {
    // ⚠️ 여기서 막혀도 발주는 이미 나갔습니다. 전체를 죽이지 않습니다.
    console.log('사장님 요약 중 오류: ' + err.message);
  }
}

// ══════════════════════════════════════════════════════════
//  💰 마감 시재 부족 알림   ⚠️ 2026-09-29 — 이제 안 씁니다
//
//  처음에는 여기서 보내게 만들었습니다. 솔라피 열쇠가 이 GAS 에만 있어서였습니다.
//  ⚠️ 사장님 지적이 맞았습니다 — 「기능도 마감체크리스트에 있는데 왜 발주에 넣어?」
//     마감 기능은 마감 GAS 안에서 끝나야 합니다.
//     지금은 마감체크리스트 Code.gs 의 시재문자_() 가 직접 보냅니다.
//
//  ⚠️ 부르지 마십시오. 옛 화면이 캐시된 폰이 보낼 수 있어 남겨둘 뿐입니다.
//     열쇠가 두 곳에 생겼지만 괜찮습니다 — 솔라피 열쇠는 거의 안 바뀌고
//     스크립트 속성이라 코드와 무관합니다.
// ══════════════════════════════════════════════════════════
function cashAlert(data) {
  const 부족 = Math.abs(parseInt(data.short, 10) || 0);
  const 지점 = String(data.branch || '백석') === 'wondang' ? '원당' : '백석';
  const 폰   = String(data.device || '');

  if (!부족) return jsonResponse({ ok: false, message: '부족액이 없습니다' });

  const now = new Date();
  const 제목 = '💰 ' + 지점 + ' 시재 부족';
  const body = formatDate(getBusinessDate(now)) + ' 마감\n\n' +
               '부족액 ' + 부족.toLocaleString() + '원\n\n' +
               '채워 넣어주세요.' + (폰 ? '\n(' + 폰 + ' 폰에서 보고했습니다)' : '');

  const channel = getByteLen(body) > CONFIG.FOOD.SMS_MAX_BYTES ? 'LMS' : 'SMS';
  const r = sendFoodSms(CART_ALERT_PHONE,
                        (channel === 'LMS') ? body : ('[' + 제목 + '] ' + body),
                        channel, 제목);

  console.log('시재 부족 알림: ' + 부족 + '원 → ' + (r.ok ? '보냄' : '실패'));

  // ⚠️ 문자가 막혀도 사장님이 알 수 있게 메일도 남깁니다. 돈 이야기입니다.
  if (!r.ok) {
    try {
      MailApp.sendEmail({
        to: CONFIG.OWNER_EMAIL,
        subject: '[문자 실패] ' + 제목,
        body: body + '\n\n문자 발송 실패: ' + (r.message || '알 수 없음'),
      });
    } catch (e) {}
  }
  return jsonResponse({ ok: r.ok });
}

function cartDeadlines_(biz) {
  const out = { '_기본': CART_TIME_DEFAULT.마감 };
  Object.keys(CART_TIME).forEach(function (k) { out[k] = CART_TIME[k].마감; });
  return out;
}

function rowHHMM_(v) {
  return v instanceof Date ? Utilities.formatDate(v, 'Asia/Seoul', 'HH:mm') : String(v || '');
}

function cartLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ②-C 바구니 보내기 — 5분마다 도는 트리거가 부릅니다
//
//  ⚠️ 왜 「매일 22:25 트리거」가 아니라 5분마다인가
//     구글의 시간 트리거는 정확하지 않습니다. 22시로 걸면 22~23시 사이
//     아무 때나 돕니다. 미락은 22:30 이 마감이라 그러면 늦습니다.
//     5분마다 돌면서 「보낼 시각이 지났나」만 보면 오차가 5분 안입니다.
//
//  ⚠️ 그리고 한 번 걸어두면 계속 돕니다. 일회성 트리거는 만들다 실패하면
//     그날 발주가 통째로 빠집니다. 중복보다 누락이 훨씬 아픕니다.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ★ 딱 한 번 실행하세요. 5분마다 도는 트리거를 겁니다.
function 바구니트리거걸기() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'sendCartDue') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('sendCartDue').timeBased().everyMinutes(5).create();
  console.log('✅ 5분마다 바구니를 확인하는 트리거를 걸었습니다');
}

// ══════════════════════════════════════════════════════════
//  [v4.0] 5분마다 도는 트리거 — 🔴 이제 문자를 보내지 않습니다
//
//  ⚠️ 2026-09-27 부터 발주는 사람이 앱에서 「발주하기」를 눌러야 나갑니다.
//     여기는 「넣으세요」를 알리기만 합니다.
//
//  ⚠️ 이 알림이 자동 발송을 대신하는 유일한 안전장치입니다.
//     안 오면 발주가 통째로 빠집니다. 함부로 끄지 마십시오.
//
//  ⚠️ 트리거 이름은 그대로 둡니다 (sendCartDue).
//     바꾸면 이미 걸려 있는 트리거가 죽은 함수를 불러 조용히 아무 일도 안 합니다.
// ══════════════════════════════════════════════════════════
function sendCartDue() {
  const now = new Date();
  // 🕗 화요일 20:30 예약 (26-10-06) — ⚠️ 여기서 막혀도 아래 알림은 돌아야 합니다
  try { 예약보내기_(now); } catch (err) { alertFailure('예약 발주 발송 중 오류', '', err.message); }
  try { 일괄발송01_(now); } catch (err) { alertFailure('01시 일괄 발주 중 오류', '', err.message); }
  const biz = getBusinessDate(now);
  const 오늘 = formatDate(biz);
  const cart = getCart(오늘);
  const 시각 = getBusinessHour(now) * 60 + now.getMinutes();   // 영업일 기준 분

  // ── ① 발주 넣으라는 알림 ── (⚠️ 26-10-02 부터 꺼짐 · CART_ALERT_SMS)
  if (CART_ALERT_SMS) CART_ALERTS.forEach(function (a) {
    const 알릴때 = a.hour * 60 + a.min;
    if (시각 < 알릴때) return;

    // 그 알림이 맡은 업체 중 아직 안 보낸 것
    const 대상 = {};
    cart.items.forEach(function (it) {
      if (CART_SKIP.indexOf(it.supplier) >= 0) return;
      if (cart.sent[it.supplier]) return;                       // 이미 보냈습니다
      const 미락인가 = (it.supplier === '미락');
      const 맡았나 = a.업체들 ? (a.업체들.indexOf(it.supplier) >= 0) : !미락인가;
      if (맡았나) {
        if (!대상[it.supplier]) 대상[it.supplier] = 0;
        대상[it.supplier]++;
      }
    });
    const 업체들 = Object.keys(대상);
    if (!업체들.length) return;                                  // 담긴 게 없으면 조용히

    // 이미 알렸나 — 🔴 한 번만 (2026-10-02 · 사장님 「발주 넣으세요 문자가 날라오는데 한번만 오게끔해줘」)
    //    전에는 45분 뒤 한 번 더 보냈습니다 (CART_ALERT_REPEAT_MIN). 이제 매장앱 22시 푸시가 그 몫을 합니다
    const 전에 = cart.alerted && cart.alerted[a.이름];
    if (전에 !== undefined && 전에 !== null) return;

    const 줄 = 업체들.map(function (s) { return s + ' ' + 대상[s] + '건'; }).join(' · ');
    const 제목 = '발주 넣으세요 (' + a.이름 + ')';
    const body = 줄 + '\n\n앱에서 확인하고 「발주하기」를 눌러주세요.' +
                 (a.이름 === '미락' ? '\n미락은 22:30 이 마감입니다.' : '');
    const channel = getByteLen(body) > CONFIG.FOOD.SMS_MAX_BYTES ? 'LMS' : 'SMS';
    const r = sendFoodSms(CART_ALERT_PHONE,
                          (channel === 'LMS') ? body : ('[' + 제목 + '] ' + body),
                          channel, 제목);

    cartLock_(function () {
      getCartSheet_().appendRow([now, 오늘, '백석점', a.이름, body, '',
                                 r.ok ? '알림' : '알림(실패)', 'server', '']);
    });
    console.log('발주 알림(' + a.이름 + '): ' + 줄 + ' → ' + (r.ok ? '보냄' : '실패'));
  });

  // ── ② 가져갈 것 알림 (사장님 탭) ──
  //    ⚠️ 발주 문자가 이미 나간 뒤에만 보냅니다.
  //       안 나간 것을 「가져가세요」 하면 헛걸음입니다.
  const 업체별 = {};
  cart.items.forEach(function (it) {
    if (!업체별[it.supplier]) 업체별[it.supplier] = [];
    업체별[it.supplier].push(it);
  });
  Object.keys(CART_NOTIFY).forEach(function (업체) {
    if (!cart.sent[업체]) return;
    if (cart.notified[업체]) return;
    const 알릴때 = cartNotifyAt_(biz, 업체);
    if (!알릴때 || 알릴때.getTime() > now.getTime()) return;
    // ⚠️ 보낸 뒤라 바구니에서는 빠졌습니다. 보낸 줄에서 내용을 찾습니다.
    sendPickupNotice_(업체, 업체별[업체] || [], 오늘, biz);
  });
}

// ── 「오늘 가져갈 것」 문자 ──────────────────────────────
function sendPickupNotice_(업체, items, 오늘, biz) {
  const c = CART_NOTIFY[업체];
  if (!c) return;

  // 같은 품목은 합칩니다 (발주 문자와 같은 방식)
  const 합 = {}, 순서 = [];
  items.forEach(function (it) {
    if (합[it.item] === undefined) { 합[it.item] = 0; 순서.push(it.item); }
    const n = parseFloat(it.qty);
    합[it.item] += (isFinite(n) && n > 0) ? n : 0;
  });
  const 목록 = 순서.map(function (이름) {
    return 합[이름] > 0 ? (이름 + ' ' + 합[이름]) : 이름;
  }).join(' · ');

  // 문자가 나간 날(영업일+1)을 적습니다 — 오늘 가져갈 것이니까요
  const 발송일 = new Date(biz);
  발송일.setDate(발송일.getDate() + 1);

  const body = '[가져갈 것 ' + formatDateShort_(발송일) + ']\n' + 목록;
  const channel = getByteLen(body) > CONFIG.FOOD.SMS_MAX_BYTES ? 'LMS' : 'SMS';
  const r = sendFoodSms(String(c.번호).replace(/-/g, ''), body, channel);

  // ⚠️ 실패해도 표시를 남깁니다. 안 남기면 5분 뒤에 또 보냅니다.
  cartLock_(function () {
    const sheet = getCartSheet_();
    sheet.appendRow([new Date(), 오늘, '백석점', 업체, body, '',
                     r.ok ? '가져갈알림' : '가져갈알림(실패)', 'server', '']);
  });

  if (!r.ok) alertFailure('가져갈 것 알림 실패 (' + 업체 + ')', body, r.message || '알 수 없음');
  else console.log('가져갈 것 알림 보냄: ' + 업체 + ' / ' + body);
}

// ⚠️ [v4.0] 결과를 돌려줍니다 — cartSend 가 사장님 요약을 만들 때 씁니다.
//    { ok, body, message }
function sendCartFor_(업체, items, 오늘, biz, device) {
  // ⚠️ 같은 품목을 합칩니다. 출처가 달라도 업체에게는 한 줄로 가야 합니다.
  //    라면용대파 1 + 대파김치 5  →  「대파 6」
  const 합 = {};
  const 순서 = [];
  items.forEach(function (it) {
    if (합[it.item] === undefined) { 합[it.item] = 0; 순서.push(it.item); }
    const n = parseFloat(it.qty);
    합[it.item] += (isFinite(n) && n > 0) ? n : 0;
  });

  const 본문조각 = 순서.map(function (이름) {
    return 합[이름] > 0 ? (이름 + ' ' + 합[이름]) : 이름;
  });

  // ⚠️ 2026-09-29 — 머리글을 제목으로 뺍니다.
  //    그전에는 본문 맨 앞에 붙였는데, 솔라피가 제목을 안 받으면
  //    본문 앞부분을 잘라 제목으로 써서 같은 글이 두 번 보였습니다.
  //
  //      [백석점 발주 9/27(일)] 부추 3, 양파, 라        ← 제목
  //      [Web발신]
  //      [백석점 발주 9/27(일)] 부추 3, 양파, 라면, …   ← 본문
  //
  //    ⚠️ SMS 에는 제목이 없습니다. 그래서 짧을 때는 본문에 넣습니다.
  const 문자 = 업체문자_(본문조각, 오늘나갔나_(오늘, 업체));   // 26-12-26 [백석] / [백석추가]
  const 제목 = 문자.제목, channel = 문자.channel, body = 문자.body;
  // ⚠️ 앱이 보낸 번호를 먼저 씁니다 (handleFoodOrder 와 같은 규칙).
  //    26-09-27 까지 여기만 CONFIG 를 먼저 봐서 사장님 번호로 나갔습니다.
  // 🔴 26-10-15 보안 점검표 3-① — 앱이 보낸 번호는 **쓰지 않습니다** (등록된 업체 번호만)
  //    전에는 앱 번호를 먼저 써서, 서버 주소를 아는 누구나 아무 번호로 우리 솔라피 문자를 보낼 수 있었습니다
  const 앱번호 = items.length ? String(items[0].phone || '').replace(/-/g, '') : '';
  const phone = String(CONFIG.FOOD.PHONES[업체] || '').replace(/-/g, '');
  if (앱번호 && 앱번호 !== phone) console.log('⚠️ 앱이 다른 번호를 보냄 — 무시하고 등록 번호로 (' + 업체 + ')');

  if (!phone) {
    alertFailure('바구니 발송 실패 — 전화번호 없음', 업체 + ' / ' + body, '전화번호가 비어 있습니다');
    return { ok: false, body: body, message: '전화번호가 비어 있습니다' };
  }

  // 🔒 같은 내용이 10분 안에 이미 나갔으면 **보내지 않습니다** (26-10-01)
  //    ⚠️ 실패가 아닙니다. 이미 나갔다는 뜻이므로 ok 로 돌려보냅니다.
  if (방금보냈나_(오늘, 업체, body)) {
    console.log('♻️ ' + 업체 + ' — 같은 발주가 방금 나갔습니다. 보내지 않습니다');
    return { ok: true, body: body, skipped: true, message: '같은 발주가 방금 나갔습니다' };
  }

  // ⚠️ 사장님 번호로 나가려 하면 한 번 더 확인합니다.
  //    사장님이 직접 사 오는 셋(원당·네이버·배달관련·사장님) 말고는 사고입니다.
  const 사장님것 = ['원당', '네이버', '배달관련', '사장님'];
  if (phone === CART_ALERT_PHONE && 사장님것.indexOf(업체) < 0) {
    console.log('⚠️ ' + 업체 + ' 발주가 사장님 번호로 나갑니다 — 번호 설정을 확인하세요');
    alertFailure('⚠️ 업체 번호가 사장님 번호입니다 (' + 업체 + ')', body,
                 'CONFIG.FOOD.PHONES 와 food.html CFG.PHONES 를 확인하세요');
  }

  const r = sendFoodSms(phone, body, channel, 제목);
  try { PropertiesService.getScriptProperties().setProperty('문자거절_' + 업체, !r.ok && !r.모름 ? 문자품목글_(body).replace(/\s+/g, '') : ''); } catch (e) {}

  // ⚠️ 보냈다는 표시를 먼저 남깁니다. 실패했어도 남깁니다.
  //    안 남기면 또 보냅니다 — 그게 바로 막으려던 일입니다.
  cartLock_(function () {
    const sheet = getCartSheet_();
    sheet.appendRow([new Date(), 오늘, '백석점', 업체, body, '',
                     r.ok ? '보냄' : '보냄(실패)', device || 'server', '']);
  });

  logFoodOrderToSheet(오늘, [{ supplier: 업체, body: body, channel: channel,
                              items: 본문조각, 실패: !r.ok }], false);

  if (!r.ok) {
    alertFailure('바구니 발송 실패 (' + 업체 + ')', body, r.message || '알 수 없음');
  } else {
    console.log('바구니 발송 완료: ' + 업체 + ' / ' + body);
  }
  return { ok: r.ok, body: body, message: r.message };
}

function formatDateShort_(d) {
  return Utilities.formatDate(d, 'Asia/Seoul', 'M/d') +
         '(' + ['일','월','화','수','목','금','토'][d.getDay()] + ')';
}

// ── 안 나간 게 남아 있으면 알린다 ────────────────────────
//    ⚠️ 예약 발송의 유일한 약점이 「조용한 누락」입니다.
//       트리거가 안 돌면 아무도 모르게 발주가 빠집니다.
//       그래서 아침에 한 번, 어제 것이 다 나갔는지 확인합니다.
function 바구니누락확인() {
  const now  = new Date();
  const 어제  = new Date(getBusinessDate(now));
  어제.setDate(어제.getDate() - 1);
  const cart = getCart(formatDate(어제));

  /* 🔕 26-11-15 매주 토요일 「어제 미락 안 나감」 경보가 거짓이었음 (9/26 · 10/10 · 10/24 · 11/7 · 11/14 — 전부 토요일)
     미락은 일요일 정기휴무라 토요일 바구니는 일요일 바구니로 이어짐(이어 담기) 또는 예약으로 넘어감 → 안 나간 게 정상
     → 오늘 바구니로 넘어온 업체(carried) · 아직 안 나간 예약이 있는 업체는 빼고 셈 */
  let 넘어감 = [];
  try { 넘어감 = getCart(formatDate(getBusinessDate(now))).carried || []; } catch (e) {}
  const 안나간업체 = {};
  cart.items.forEach(function (it) {
    if (cart.sent[it.supplier]) return;
    if (넘어감.indexOf(it.supplier) >= 0) return;
    try { if (대기예약_(it.supplier).length) return; } catch (e) {}
    안나간업체[it.supplier] = true;
  });

  const 목록 = Object.keys(안나간업체);
  if (!목록.length) return;

  alertFailure(
    '⚠️ 어제 발주가 안 나갔습니다 (' + 목록.length + '곳)',
    formatDate(어제) + '\n\n' + 목록.join(' · ') + '\n\n담겨는 있는데 문자가 안 나갔습니다.',
    '보낼 시각에 트리거가 안 돈 것으로 보입니다. 지금 업체에 직접 연락하세요.'
  );
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ③ 고기 발주 처리
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
/**
 * 🔴 같은 내용이 3분 안에 또 오면 건너뜁니다 (2026-10-02)
 *    매장앱이 느려 직원이 여러 번 눌렀고 10/1 고기 입고가 4번 들어갔습니다 → 손익 고기값 4배
 *    v5.2 정정 기능 뒤로는 여러 번 누르면 업체에 「⚠️정정」 문자가 여러 통 갈 수 있습니다
 *    → 화면에서도 막았지만(매장앱 v7) 서버도 한 번 더 막습니다
 */
function 방금같은것_(종류, data) {
  const 내용 = JSON.stringify(data, function (k, v) { return k === 'date' ? undefined : v; });
  const key = 'dup_' + 종류 + '_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, 내용, Utilities.Charset.UTF_8));
  const cache = CacheService.getScriptCache();
  if (cache.get(key)) return true;
  cache.put(key, '1', 180);
  data._dup = key;   // 처리 못 했으면 같은것풀기_ 로 풀어 줌
  return false;
}
/* 🔓 26-12-29 처리하다 오류가 났거나 업체 카톡이 거절됐으면 표시를 풂 — 안 풀면 3분 안에 다시 눌러도 「이미 들어감」이 됨 (거짓 보냄) */
function 같은것풀기_(data) { try { if (data && data._dup) CacheService.getScriptCache().put(data._dup, '', 1); } catch (e) {} }

function handleOrder(data) {
  if (방금같은것_('order', data)) { console.log('같은 고기 발주가 3분 안에 또 옴 → 건너뜀'); return jsonResponse({ ok: true, dup: true }); }
  const gcUse  = parseFloat(data.gc_use)  || 0;
  const gcDone = parseFloat(data.gc_done) || 0;
  const gcIng  = parseFloat(data.gc_ing)  || 0;
  const dc      = parseFloat(data.dc)      || 0;
  const mc      = parseFloat(data.mc)      || 0;
  const mcMax   = data.mc_max === true;
  const extras  = data.extras || [];

  const now       = new Date();

  // [v2.2] 달력상의 오늘이 아니라 "영업일" 로 판단한다.
  //        화요일 00:35 에 넣은 발주는 월요일 영업분이다. 위 getBusinessDate 설명 참고.
  const bizNow    = getBusinessDate(now);
  const dateStr   = formatDate(bizNow);
  const dayOfWeek = bizNow.getDay();

  // [v2.1 일반화] 화요일 고정휴무 + 공휴일을 모두 반영해서 서버가 직접
  // 지연발송 여부를 판단한다 (프론트가 보내는 monday_delay 값은 더 이상 사용 안 함 —
  // 예전엔 월요일일 때만 이 처리가 됐어서 다른 휴무일 전날 주문은 그냥 나가버렸음).
  const tomorrowCheck = new Date(bizNow);
  tomorrowCheck.setDate(bizNow.getDate() + 1);

  // [v2.2] 영업일이 화요일이면 내일(수요일)이 영업일이라도 저녁까지 모아둔다.
  //        화요일은 가게가 쉬는 날이라 낮에 넣은 발주도 저녁에 한 번에 보내는 게
  //        사장님이 쓰시던 방식이다. (식자재 20:30, 고기 20:00)
  // 고기는 업체 기준으로 본다 — 업체가 쉬면 납품을 못 받으므로 다음 영업일로 미룬다.
  const isMondayDelay = isMeatVendorClosed(tomorrowCheck) || isOurClosedDay(bizNow);

  const currentStock = gcUse + gcDone + gcIng;
  const target       = getTargetWithHoliday(now, dayOfWeek);
  const rawOrder     = target - currentStock;
  const calcOrder    = rawOrder <= 0 ? 0 : Math.round(rawOrder);
  let   gcOrder      = Math.min(Math.max(calcOrder, CONFIG.BAESEOK.MIN_ORDER), CONFIG.BAESEOK.MAX_ORDER);
  // 🥩 [v6.0 26-12-12] 곱창은 사장앱 서버가 매출 통계로 계산해 직원앱이 gc_plan 으로 넘깁니다 (0~2)
  //   사장님 「매일 기록은 하되, 시키고 말고의 판단을 직원이 하지 않는 방향」 · 「주문에는 반드시 곱창 1보」
  //   ⚠️ gc_plan 이 없으면(옛 판·서버 못 닿음) 위 옛 계산 그대로 — 끊기지 않게
  // 🥩 [v6.1 26-12-22] 사장님 「계산은 굳이 직원이 봐야 의미없어. 뒤에서해야해」 → 앱이 안 넘기면 여기서 직접 물어봅니다
  //   사장님 「토요일은 정말 지금 체계를 잡기 위한거니까 기록만해」 → 토요일(영업일)은 업체에 절대 안 보냄 · 발주는 일요일 재고로
  const 토기록 = dayOfWeek === 6;
  if (!토기록 && (data.gc_plan === undefined || data.gc_plan === null || data.gc_plan === '')) data.gc_plan = 곱창계산받기_(data);
  const 자동 = data.gc_plan !== undefined && data.gc_plan !== null && data.gc_plan !== '' && !isNaN(+data.gc_plan);
  const 딸린것 = dc > 0 || mc > 0 || mcMax || extras.length > 0;
  if (토기록) gcOrder = 0;
  else if (자동) gcOrder = Math.min(CONFIG.BAESEOK.MAX_ORDER, Math.max(딸린것 ? 1 : 0, Math.round(+data.gc_plan)));
  const 안시킴 = 토기록 || (자동 && gcOrder === 0 && !딸린것);

  console.log('발주계산 | 요일:' + dayOfWeek + ' 현재고:' + currentStock + ' 목표:' + target + ' 계산:' + calcOrder + ' 최종:' + gcOrder + ' 지연발송:' + isMondayDelay);

  // [v5.1] 정정 발주 (2026-10-01 · 사장님 결정 「정정 문자로」)
  //   같은 영업일에 앞서 보낸 고기 발주가 있으면 이번 것이 **정정**입니다.
  //   ⚠️ 앞 줄은 지우지 않고 M열에 「대체됨」만 적습니다 (기록을 지우지 않는 규칙)
  //   ⚠️ 앞 발주가 아직 예약 상태(업체가 못 받음)면 정정 문자를 보낼 필요가 없습니다.
  //      예약만 이번 것으로 바뀝니다.
  const 예약중 = 예약목록_().some(function (x) { return x.dateStr === dateStr; });
  //   ⚠️ [v6.1] 앞 줄이 「안 시킴」(곱창 0)이면 업체는 받은 것이 없음 → 정정·취소 문자 보내지 않음
  const 앞발주수 = 앞발송수_(dateStr);
  앞줄대체_(CONFIG.SHEET_ORDER, dateStr, 13);
  const 정정 = 앞발주수 > 0 && !예약중;           // 업체가 이미 앞 문자를 받았다
  const 정정머리 = 정정 ? '⚠️ 정정 — 앞서 보낸 발주 대신 이것으로 부탁드립니다\n' : '';
  const 정정날짜 = 정정 ? ' ⚠️정정' : '';
  if (앞발주수 > 0) console.log('정정 발주 | 앞 발주 ' + 앞발주수 + '줄 대체됨 · 예약중:' + 예약중);

  data._줄 = logOrderToSheet(dateStr, gcUse, gcDone, gcIng, currentStock, target, gcOrder, 토기록 ? 0 : dc, 토기록 ? 0 : mc, 토기록 ? [] : extras, isMondayDelay, 고기요일글_(data.days), 토기록 ? '토요일·기록만' : 자동 ? (안시킴 ? '통계·안시킴' : '통계') : '');

  // 🥩 [v6.0] 곱창도 넉넉하고 대창·막창·추가도 없음 → 업체에 안 보냄 · 재고 기록만 · 사장님께만 알림
  if (안시킴) {
    if (예약중) 예약발주거두기_(dateStr);
    let sentFail = false;
    const 취소 = 앞발주수 > 0 && !예약중;   // 업체가 앞 발주를 이미 받았다 → 취소 문자
    if (취소) {
      const rc = sendAlimtalk(CONFIG.VENDOR_NUMBER, CONFIG.KAKAO.TEMPLATES.VENDOR_ORDER, { '날짜': dateStr + ' ⚠️정정', '발주요약': '⚠️ 정정 — 앞서 보낸 발주는 취소합니다. 오늘은 주문 없습니다' });
      if (!rc.ok) { 고기발송실패_(data, rc); alertFailure('고기 발주 취소 문자 실패', dateStr, rc.error); sentFail = true; }
    }
    sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
      '날짜'     : dateStr,
      '쓰는것'   : String(gcUse) + 요일괄호_(data.days, 'use'),
      '연육완료' : String(gcDone) + 요일괄호_(data.days, 'done'),
      '연육중'   : String(gcIng) + 요일괄호_(data.days, 'ing'),
      '목표'     : 토기록 ? '토요일 기록만' : '통계 계산',
      '발주요약' : (토기록 ? '토요일 — 재고만 기록 (업체에 안 보냄 · 발주는 일요일)' + (딸린것 ? '\n⚠️ 대창·막창·추가를 골랐지만 안 보냈습니다 → 일요일에 넣어 주세요' : '')
                            : '오늘은 안 시킴 — 곱창 재고 넉넉 (재고만 기록)') + (취소 ? '\n▶ 앞서 보낸 발주는 업체에 취소 문자' : ''),
    });
    return jsonResponse({ ok: !sentFail, gc_order: 0, target: target, none: true });
  }

  const orderParts = ['곱창 ' + gcOrder + '개'];
  if (dc > 0) orderParts.push('대창 ' + dc + '개');
  if (mcMax)       orderParts.push('막창 최대치');
  else if (mc > 0) orderParts.push('막창 ' + mc + '개');
  if (extras.length > 0) orderParts.push(extras.join(' · '));
  const orderSummary = orderParts.join(' / ');

  const baseTarget  = CONFIG.BAESEOK.TARGET_BY_DAY[dayOfWeek];
  const holidayNote = target > baseTarget ? ' (+1 연휴보정)' : '';
  const minNote     = gcOrder === CONFIG.BAESEOK.MIN_ORDER && calcOrder < CONFIG.BAESEOK.MIN_ORDER ? ' (최소' + CONFIG.BAESEOK.MIN_ORDER + '개 적용)' : '';
  const maxNote     = gcOrder === CONFIG.BAESEOK.MAX_ORDER && calcOrder > CONFIG.BAESEOK.MAX_ORDER ? ' (최대' + CONFIG.BAESEOK.MAX_ORDER + '개 적용)' : '';
  const bigoNote    = 자동 ? ' (통계 계산)' : holidayNote + minNote + maxNote;

  if (isMondayDelay) {
    // [v2.1] 실제 발송 시점(마지막 휴무일 저녁 20시)을 계산 — 휴무일이
    // 연달아 겹쳐도(예: 공휴일+화요일) 정확한 다음 영업일까지 자동으로 건너뜀
    let deliveryDay = new Date(bizNow);
    deliveryDay.setDate(bizNow.getDate() + 1);
    while (isMeatVendorClosed(deliveryDay)) {
      deliveryDay.setDate(deliveryDay.getDate() + 1);
    }
    const sendDay = new Date(deliveryDay);
    sendDay.setDate(deliveryDay.getDate() - 1);
    sendDay.setHours(20, 0, 0, 0);

    const DOW_KR = ['일', '월', '화', '수', '목', '금', '토'];
    const sendDayLabel = DOW_KR[sendDay.getDay()] + '요일';

    // [v2.2] 예약 시각이 이미 지났으면 트리거를 걸 수 없다.
    //        예: 화요일 21시에 발주 → 화요일 20시는 이미 과거.
    //        이 경우 모아둘 이유가 없으므로 바로 보낸다.
    if (sendDay.getTime() <= now.getTime()) {
      console.log('예약 시각이 이미 지남 → 즉시 발송으로 전환 (' + sendDayLabel + ' 20:00)');
      // [v5.1] 남아 있는 예약이 있으면 거둡니다. 안 거두면 트리거가 앞 것을 또 보냅니다
      if (예약중) 예약발주거두기_(dateStr);
      const rn = sendAlimtalk(CONFIG.VENDOR_NUMBER, CONFIG.KAKAO.TEMPLATES.VENDOR_ORDER, {
        '날짜'     : dateStr + 정정날짜,
        '발주요약' : 정정머리 + orderSummary,
      });
      if (!rn.ok) {
        고기발송실패_(data, rn);
        alertFailure('고기 발주 업체 발송 실패 (예약시각 경과분)', orderSummary, rn.error);
        return jsonResponse({ ok: false, gc_order: gcOrder, target: target, error: rn.error });
      }
      sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
        '날짜'     : dateStr,
        '쓰는것'   : String(gcUse) + 요일괄호_(data.days, 'use'),
        '연육완료' : String(gcDone) + 요일괄호_(data.days, 'done'),
        '연육중'   : String(gcIng) + 요일괄호_(data.days, 'ing'),
        '목표'     : String(target) + (bigoNote ? bigoNote : ''),
        '발주요약' : 정정머리 + orderSummary + '\n▶ 예약시각이 지나 바로 발송했습니다',
      });
      return jsonResponse({ ok: true, gc_order: gcOrder, target: target, correction: 정정 });
    }

    const 예약들 = 예약목록_().filter(function (x) { return x.dateStr !== dateStr; });
    예약들.push({ dateStr: dateStr, orderSummary: orderSummary, 양: { gc: gcOrder, dc: dc, mc: mc, mcMax: mcMax, extras: extras } });
    예약저장_(예약들);

    ScriptApp.getProjectTriggers().forEach(function(t) {
      if (t.getHandlerFunction() === 'sendPendingMondayOrder') ScriptApp.deleteTrigger(t);
    });

    ScriptApp.newTrigger('sendPendingMondayOrder').timeBased().at(sendDay).create();

    console.log('휴무 감지 → 발주 예약 완료 → ' + sendDayLabel + ' 20:00 업체 발송 예정: ' + orderSummary);

    const rp = sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
      '날짜'     : dateStr + ' ⏰예약',
      '쓰는것'   : String(gcUse) + 요일괄호_(data.days, 'use'),
      '연육완료' : String(gcDone) + 요일괄호_(data.days, 'done'),
      '연육중'   : String(gcIng) + 요일괄호_(data.days, 'ing'),
      '목표'     : String(target) + (bigoNote ? bigoNote : ''),
      '발주요약' : orderSummary + '\n▶ ' + sendDayLabel + ' 20:00 업체 자동발송' +
                   (앞발주수 > 0 ? '\n▶ 앞서 넣은 예약을 이것으로 바꿨습니다' : '') +
                   (예약들.length > 1 ? '\n▶ 앞날 예약과 합쳐 한 번에: ' + 예약합치기_(예약들) : ''),
    });

    // 예약 자체는 저장됐으므로 실패해도 발주는 살아있다.
    // 다만 "예약됐다"는 확인을 못 받으신 상태이므로 알려드린다.
    if (!rp.ok) {
      alertFailure('발주 예약 확인 알림톡 실패 (예약 자체는 정상)',
                   orderSummary + ' → ' + sendDayLabel + ' 20:00 발송 예정', rp.error);
    }

    return jsonResponse({ ok: true, gc_order: gcOrder, target: target, scheduled: true });
  }

  // [v5.1] 바로 보내는 날인데 예약이 남아 있으면 거둡니다 (앞 것이 또 나가지 않게)
  if (예약중) 예약발주거두기_(dateStr);

  const r1 = sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
    '날짜'     : dateStr + 정정날짜,
    '쓰는것'   : String(gcUse) + 요일괄호_(data.days, 'use'),
    '연육완료' : String(gcDone) + 요일괄호_(data.days, 'done'),
    '연육중'   : String(gcIng) + 요일괄호_(data.days, 'ing'),
    '목표'     : String(target) + (bigoNote ? bigoNote : ''),
    '발주요약' : 정정머리 + orderSummary,
  });

  const r2 = sendAlimtalk(CONFIG.VENDOR_NUMBER, CONFIG.KAKAO.TEMPLATES.VENDOR_ORDER, {
    '날짜'     : dateStr + 정정날짜,
    '발주요약' : 정정머리 + orderSummary,
  });

  // 업체 발송(r2)이 진짜다. 사장님 보고(r1)는 못 받아도 발주는 나가야 한다.
  if (!r2.ok) {
    고기발송실패_(data, r2);
    alertFailure('고기 발주 업체 발송 실패', orderSummary, r2.error);
    return jsonResponse({ ok: false, gc_order: gcOrder, target: target, error: r2.error });
  }
  if (!r1.ok) {
    console.log('사장님 보고 알림톡만 실패 (업체 발송은 성공): ' + r1.error);
  }

  return jsonResponse({ ok: true, gc_order: gcOrder, target: target, correction: 정정 });
}

// ════════════════════════════════════════════════════════════
// ✏️ 정정 발주 도우미 (2026-10-01)
// ════════════════════════════════════════════════════════════

/** 지금 걸려 있는 고기 예약 발주의 영업일 ("26.10.06(월)") — 없으면 '' */
/* [v6.2 26-12-23] 예약은 **여러 날** 들어갈 수 있음 — 월요일이 공휴일이면 일요일·월요일 발주가 둘 다 화요일 20:00 예약
     ⚠️ 전에는 자리가 하나라 나중 것이 앞 것을 덮어썼음 (앞 날의 대창·천엽까지 사라짐) → 날짜별로 두고 보낼 때 더함
     같은 날 고쳐 올리면 그날 것만 바뀜 */
function 예약목록_() {
  const s = PropertiesService.getScriptProperties().getProperty('PENDING_MONDAY_ORDER');
  if (!s) return [];
  try { const p = JSON.parse(s); return Array.isArray(p.목록) ? p.목록 : (p.dateStr ? [{ dateStr: p.dateStr, orderSummary: p.orderSummary }] : []); } catch (e) { return []; }
}
/** 예약 여러 날 → 업체 문자 한 통. 수량을 더함 (옛 꼴이 섞이면 줄로 이어 붙임) */
function 예약합치기_(목록) {
  if (목록.length === 1) return 목록[0].orderSummary;
  if (목록.some(function (x) { return !x.양; })) return 목록.map(function (x) { return x.orderSummary; }).join(' + ');
  const 합 = { gc: 0, dc: 0, mc: 0, mcMax: false, extras: [] };
  목록.forEach(function (x) { 합.gc += x.양.gc; 합.dc += x.양.dc; 합.mc += x.양.mc; 합.mcMax = 합.mcMax || x.양.mcMax;
    x.양.extras.forEach(function (e) { if (합.extras.indexOf(e) < 0) 합.extras.push(e); }); });
  return 발주글_(합);
}
function 발주글_(o) {
  const a = ['곱창 ' + o.gc + '개'];
  if (o.dc > 0) a.push('대창 ' + o.dc + '개');
  if (o.mcMax) a.push('막창 최대치'); else if (o.mc > 0) a.push('막창 ' + o.mc + '개');
  if (o.extras.length > 0) a.push(o.extras.join(' · '));
  return a.join(' / ');
}
function 예약저장_(목록) {
  PropertiesService.getScriptProperties().setProperty('PENDING_MONDAY_ORDER', JSON.stringify({ dateStr: 목록[목록.length - 1].dateStr, orderSummary: 예약합치기_(목록), 목록: 목록 }));
}

/** 그날 예약만 거둡니다 — 다른 날 예약이 남으면 트리거도 그대로 */
function 예약발주거두기_(dateStr) {
  const 남은 = 예약목록_().filter(function (x) { return x.dateStr !== dateStr; });
  if (남은.length) { 예약저장_(남은); console.log('그날 예약만 거둠 · 남은 예약 ' + 남은.length); return; }
  PropertiesService.getScriptProperties().deleteProperty('PENDING_MONDAY_ORDER');
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'sendPendingMondayOrder') ScriptApp.deleteTrigger(t);
  });
  console.log('앞 예약 발주를 거뒀습니다 (정정)');
}

/**
 * 같은 영업일 · 백석점의 앞 줄들에 「대체됨」을 적습니다. 적은 줄 수를 돌려줍니다.
 *   ⚠️ 지우지 않습니다. 상태 칸(상태열)에 글자만 적습니다.
 *   상태열: 발주기록 13(M) · 입고기록 8(H)
 */
function 앞줄대체_(시트이름, dateStr, 상태열) {
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(시트이름);
  if (!sheet || sheet.getLastRow() < 2) return 0;
  상태열머리_(sheet, 상태열);
  const n = Math.min(300, sheet.getLastRow() - 1);
  const 시작 = sheet.getLastRow() - n + 1;
  const v = sheet.getRange(시작, 1, n, 상태열).getValues();
  let 수 = 0;
  for (let i = 0; i < v.length; i++) {
    if (String(v[i][0]).trim() !== dateStr) continue;
    if (String(v[i][1]).trim() !== '백석점') continue;
    if (String(v[i][상태열 - 1]).trim() === '대체됨') continue;
    sheet.getRange(시작 + i, 상태열).setValue('대체됨');
    수++;
  }
  return 수;
}

/** [v6.1] 같은 날 앞서 **업체에 보낸(또는 예약한)** 고기 발주 수 — 곱창 0 은 기록만 한 줄이라 안 셈 · 읽기만 */
/* 📵 26-12-29 고기 발주 카톡이 업체에 안 갔음 → 그 줄 P칸에 적고(직원앱이 읽음) · 거절이면 바로 다시 누를 수 있게 풂 */
function 고기발송실패_(data, r) {
  try {
    const sh = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_ORDER);
    상태열머리_(sh, 13); if (String(sh.getRange(1, 16).getValue() || '') === '') sh.getRange(1, 16).setValue('업체 발송');
    sh.getRange(data._줄, 16).setValue(r.모름 ? '확인필요' : '발송실패');
  } catch (e) { console.log('고기 발송실패 표시 못 함: ' + e.message); }
  if (!r.모름) 같은것풀기_(data);
}
function 앞발송수_(dateStr) {
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_ORDER);
  if (!sheet || sheet.getLastRow() < 2) return 0;
  // 26-12-29 업체에 안 간 줄(P칸 「발송실패」)은 건너뛰고 **마지막으로 간 것**을 봄 — 안 간 것을 「앞서 보낸 발주」라고 하지 않게
  const n = Math.min(300, sheet.getLastRow() - 1);
  const v = sheet.getRange(sheet.getLastRow() - n + 1, 1, n, 16).getValues();
  for (let i = v.length - 1; i >= 0; i--) {
    if (String(v[i][0]).trim() !== dateStr || String(v[i][1]).trim() !== '백석점' || String(v[i][15]).trim() === '발송실패') continue;
    return Number(v[i][7]) > 0 ? 1 : 0;
  }
  return 0;
}

/** [v6.1] 곱창 몇 보 — 사장앱 서버(meatplan)에 물어봄. 못 받으면 '' → 옛 계산으로 (발주가 끊기지 않게) */
function 곱창계산받기_(data) {
  const n = function (v) { return parseFloat(v) || 0; };
  const 보낼것 = JSON.stringify({ code: 'baekseok', use: n(data.gc_use), done: n(data.gc_done), ing: n(data.gc_ing), dc: n(data.dc), mc: n(data.mc),
    mcMax: data.mc_max === true, extras: data.extras || [], days: data.days || {}, commit: true });
  for (let i = 0; i < 2; i++) {
    try {
      const res = UrlFetchApp.fetch('https://endearing-frangollo-dc109d.netlify.app/.netlify/functions/owner-api?a=meatplan',
        { method: 'post', contentType: 'text/plain', payload: 보낼것, muteHttpExceptions: true });
      const j = JSON.parse(res.getContentText());
      if (j && j.ok && !isNaN(+j.gc)) return +j.gc;
      console.log('곱창 계산 응답 이상: ' + res.getResponseCode());
    } catch (e) { console.log('곱창 계산 못 받음: ' + e.message); }
  }
  return '';
}

/** 상태 · 보낸 시각 머리글이 비어 있으면 채웁니다 (옛 시트는 이 칸이 없습니다) */
function 상태열머리_(sheet, 상태열) {
  const h = sheet.getRange(1, 상태열, 1, 2).getValues()[0];
  if (!h[0]) sheet.getRange(1, 상태열).setValue('상태');
  if (!h[1]) sheet.getRange(1, 상태열 + 1).setValue('보낸 시각');
}

/**
 * 「15시02분」 — 보낸 시각
 *   ⚠️ "15:02" 로 적으면 시트가 시각으로 바꿔 1899년 날짜가 됩니다 (2026-09 의 46266 사고와 같은 병)
 *      그래서 시트가 못 알아보는 꼴로 적습니다.
 */
function 보낸시각_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'HH시mm분');
}

/**
 * 📋 오늘 고기 발주·입고가 나갔나 — 매장앱이 두 폰에서 같이 봅니다 (2026-10-01)
 *   사장님: 「고기발주입고 공유가 안되서 아직안한것으로 나옴」
 *   → 「보냈다」를 폰에만 적고 있었습니다. 시트(발주기록·입고기록)가 진실입니다.
 *   답: { ok, order: '15시02분' | '보냄' | null, stock: … }
 */
function 오늘고기_() {
  const 오늘 = formatDate(getBusinessDate(new Date())), 달력 = formatDate(new Date());
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  // 🔍 26-12-29 V = 들어간 내용 (직원앱이 「내가 누른 것이 맞나」 맞춰 봄 — 있을 때만 「보냄」) · 입고는 자정 넘으면 달력 날짜로 적히므로 둘 다 봄
  const out = { ok: true, date: 오늘, order: null, stock: null, orderV: null, stockV: null, orderFail: '' };
  const 찾기 = function (시트이름, 상태열, 칸들) {
    const sh = ss.getSheetByName(시트이름);
    if (!sh || sh.getLastRow() < 2) return null;
    const n = Math.min(100, sh.getLastRow() - 1);
    const v = sh.getRange(sh.getLastRow() - n + 1, 1, n, 16).getDisplayValues();
    for (let i = v.length - 1; i >= 0; i--) {               // 최근 것부터
      const 날 = String(v[i][0]).trim(); if (날 !== 오늘 && !(상태열 === 8 && 날 === 달력)) continue;
      if (String(v[i][1]).trim() !== '백석점') continue;
      if (String(v[i][상태열 - 1] || '').trim() === '대체됨') continue;
      return { at: String(v[i][상태열] || '').trim() || '보냄', V: 칸들.map(function (c) { return String(v[i][c]).trim(); }).join('|'), 실패: 상태열 === 13 ? String(v[i][15] || '').trim() : '' };
    }
    return null;
  };
  const o = 찾기(CONFIG.SHEET_ORDER, 13, [2, 3, 4, 8, 9, 10]), s = 찾기(CONFIG.SHEET_STOCK, 8, [2, 3, 4, 5, 6]);
  if (o) { out.order = o.at; out.orderV = o.V; out.orderFail = o.실패; }
  if (s) { out.stock = s.at; out.stockV = s.V; }
  return out;
}

/** 🔍 오늘고기_ 가 무엇을 주는지 — 읽기만 합니다 (안전) */
function 오늘고기_확인() {
  Logger.log(JSON.stringify(오늘고기_()));
}


// ── 휴무일(화요일+공휴일) 20:00 고기 발주 트리거 [v2.1 일반화] ──
function sendPendingMondayOrder() {
  const props      = PropertiesService.getScriptProperties();
  const pendingStr = props.getProperty('PENDING_MONDAY_ORDER');
  if (!pendingStr) { console.log('예약된 발주 없음 → 종료'); return; }

  const pending = JSON.parse(pendingStr);
  props.deleteProperty('PENDING_MONDAY_ORDER');

  const r = sendAlimtalk(CONFIG.VENDOR_NUMBER, CONFIG.KAKAO.TEMPLATES.VENDOR_ORDER, {
    '날짜'     : pending.dateStr,
    '발주요약' : pending.orderSummary,
  });

  // 트리거는 성공·실패와 무관하게 정리한다 (안 지우면 다음 예약과 겹친다)
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'sendPendingMondayOrder') ScriptApp.deleteTrigger(t);
  });

  if (!r.ok) {
    // 예약 발송은 사장님이 화면을 보고 있지 않은 시각(20:00)에 돌아간다.
    // 여기서 놓치면 다음 날 고기가 안 들어온다.
    alertFailure('예약 고기 발주 업체 발송 실패', pending.orderSummary, r.error);
    return;
  }

  console.log('예약 발주 업체 발송 완료: ' + pending.orderSummary);
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ④ 입고 처리 (기존 그대로)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function handleStock(data) {
  if (방금같은것_('stock', data)) { console.log('같은 입고가 3분 안에 또 옴 → 건너뜀'); return jsonResponse({ ok: true, dup: true }); }
  const gc     = parseInt(data.gc)  || 0;
  const dc     = parseInt(data.dc)  || 0;
  const mc     = parseInt(data.mc)  || 0;
  const bs     = parseInt(data.bs)  || 0;
  const extras = data.extras || [];

  const dateStr = formatDate(new Date());

  // [v5.2] 입고 정정 (2026-10-01 · 사장님 결정 「가 방식」)
  //   같은 날 앞서 보낸 입고가 있으면 이번 것이 **정정**입니다. 앞 줄 H열에 「대체됨」.
  //   ⚠️ 손익 GAS(syncMeatCosts)가 「대체됨」 줄을 빼고 고기값을 셉니다 — 둘이 짝입니다
  //      예전에는 같은 날 줄을 전부 더해서 고쳐 보내면 고기값이 두 배가 됐습니다
  //   ⚠️ 「추가 입고」와 구분하지 않습니다. 사장님: 하루에 입고가 두 번 들어오는 날은 「없음」 (26-10-01)
  //      그런 날이 생기면 앞 것이 빠집니다 → 앱이 「고친 건가요, 추가인가요」를 물어야 합니다
  const 앞입고수 = 앞줄대체_(CONFIG.SHEET_STOCK, dateStr, 8);
  const 입고정정 = 앞입고수 > 0;
  if (입고정정) console.log('정정 입고 | 앞 입고 ' + 앞입고수 + '줄 대체됨');

  const 입고줄 = logStockToSheet(dateStr, gc, dc, mc, bs, extras);

  const stockParts = [];
  if (gc > 0) stockParts.push('곱창 ' + gc + '개');
  if (dc > 0) stockParts.push('대창 ' + dc + '개');
  if (mc > 0) stockParts.push('막창 ' + mc + '개');
  if (bs > 0) stockParts.push('박스 ' + bs + '개');
  if (extras.length > 0) stockParts.push(extras.join(' · '));
  const stockSummary = stockParts.length > 0 ? stockParts.join(' / ') : '입고 없음';

  const stockVars = {
    '날짜'    : dateStr + (입고정정 ? ' ⚠️정정' : ''),
    '입고요약' : (입고정정 ? '⚠️ 정정 — 앞서 보낸 입고 대신 이것입니다\n' : '') + stockSummary,
  };
  const s1 = sendAlimtalk(CONFIG.OWNER_NUMBER,  CONFIG.KAKAO.TEMPLATES.STOCK_REPORT, stockVars);
  const s2 = sendAlimtalk(CONFIG.VENDOR_NUMBER, CONFIG.KAKAO.TEMPLATES.STOCK_REPORT, stockVars);
  /* 🔍 26-11-15 사장님 「11월 14일 입고가 (카톡으로) 안 갔음 · 솔라피에 실패 기록도 없음 · 이번 처음」
     → 입고기록 J칸에 카톡 결과를 남김 (사장님 · 업체 각각 OK / 실패 사유) — 다음에 같은 일이 생기면 시트만 보면 됨
     ⚠️ 손익은 A~H 만 읽음 · J 는 영향 없음 */
  try { SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_STOCK).getRange(입고줄, 10)
          .setValue('카톡 사장님 ' + (s1.ok ? 'OK' : '실패 ' + s1.error) + ' · 업체 ' + (s2.ok ? 'OK' : '실패 ' + s2.error) + ' · ' + 보낸시각_()); } catch (e) {}

  if (!s1.ok || !s2.ok) {
    alertFailure('입고 알림 발송 실패', stockSummary, (s1.error || s2.error));
    return jsonResponse({ ok: false, error: (s1.error || s2.error) });
  }

  return jsonResponse({ ok: true, correction: 입고정정 });
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑤ [v2.0] 식자재 발주 처리
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function handleFoodOrder(data) {
  const msgs    = data.messages || [];
  const now     = new Date();
  const bizNow  = getBusinessDate(now);
  const dateStr = formatDate(bizNow);

  // [v2.2] 화면이 보내주는 delay_to_tuesday 를 그대로 믿지 않고 서버가 다시 판단한다.
  //
  //   왜 바꿨나 — 2026-08-18
  //     화면(food.html)이 날짜는 영업일로 보면서 시각은 실제 시계로 봤다.
  //     그래서 화요일 00:35 에 넣은 월요일 영업분 발주가 "월요일 0시" 로 판단되어
  //     즉시 발송으로 나가버렸다. 화요일 저녁에 나갔어야 했다.
  //
  //   화면도 같이 고쳤지만, 브라우저에 옛 화면이 캐시돼 있으면 또 틀린 값이 온다.
  //   고기 발주는 이미 서버가 직접 판단하고 있었다. 식자재도 같은 방식으로 맞춘다.
  const delayed  = shouldHoldUntilTuesday(now);
  const 화면판단  = data.delay_to_tuesday === true;
  if (delayed !== 화면판단) {
    console.log('⚠️ 화면과 서버 판단이 다름 → 서버 기준 적용 | 화면:' + 화면판단 +
                ' 서버:' + delayed + ' (영업일 ' + dateStr + ', 실제 ' + now + ')');
  }

  if (msgs.length === 0) return jsonResponse({ ok: false, message: '발주 항목 없음' });

  /* 🍶 26-12-26 주류 — 토요일엔 안 보냄 (사장님 「토요일에 발주가 안된다」 · 발주일 일·수·목) · 글은 서버가 만듦 · 10분 안 같은 것은 한 번만
     🔴 같은 것 막기가 꼭 있어야 함 — 두 번 가면 두 번째가 「더 추가하겠습니다」가 되어 업체가 정말 두 배로 가져옴 (9/17 주류 6통) */
  if (bizNow.getDay() === 6 && msgs.every(function (m) { return m.supplier === '주류'; }))
    return jsonResponse({ ok: true, status: 'held', results: [{ supplier: '주류', ok: true, held: true }] });
  let 앞주류 = null;
  const 주류들 = msgs.filter(function (m) { return m.supplier === '주류' && m.items && m.items.length; });
  if (주류들.length) {
    const 표 = 주류들.map(function (m) { return m.items.join(','); }).join('/');
    let 겹침 = false;
    cartLock_(function () {
      const P = PropertiesService.getScriptProperties(); let 앞 = null; try { 앞 = JSON.parse(P.getProperty('주류최근') || 'null'); } catch (e) {}
      앞주류 = 앞;
      겹침 = !!(앞 && 앞.표 === 표 && 앞.날 === dateStr && now.getTime() - 앞.at < 10 * 60 * 1000);
      if (!겹침) P.setProperty('주류최근', JSON.stringify({ 표: 표, 날: dateStr, at: now.getTime() }));
    });
    if (겹침) { console.log('♻️ 주류 — 같은 발주가 방금 나갔습니다'); return jsonResponse({ ok: true, status: delayed ? 'scheduled' : undefined, results: [{ supplier: '주류', ok: true, skipped: true }] }); }
    const 추가 = !!(앞주류 && 앞주류.날 === dateStr);
    주류들.forEach(function (m) { const x = 업체문자_(m.items, 추가); m.body = x.body; m.channel = x.channel; m.제목 = x.제목; });
  }

  // 스프레드시트 기록 (즉시 / 예약 모두)
  logFoodOrderToSheet(dateStr, msgs, delayed);
  // 🍶 주류가 나갔으면 두 폰이 같이 보게 표시 · 입력값은 비움 (26-10-04)
  if (msgs.some(function (m) { return m.supplier === '주류'; })) 주류저장_(dateStr, { sent: Utilities.formatDate(now, 'Asia/Seoul', 'HH:mm') + (delayed ? ' 예약' : ''), stock: {}, checks: {}, reset: true });

  if (delayed && scheduleFoodTrigger(now)) {
    // 월·화 발주 → 화요일 20:30 예약
    savePendingFoodOrder(msgs, dateStr);

    console.log('식자재 발주 화요일 예약 완료: ' + dateStr);
    return jsonResponse({ ok: true, status: 'scheduled' });

  } else {
    // [v2.2] 예약 시각(화요일 20:30)이 이미 지났으면 모아둘 이유가 없다 → 즉시 발송
    // 즉시 발송
    const results = [];
    const 실패   = [];
    let 모름 = false;
    msgs.forEach(function(m) {
      const phone = String(CONFIG.FOOD.PHONES[m.supplier] || '').replace(/-/g, '');   // 🔴 26-10-15 등록 번호만 (보안 3-①)
      if (!phone) {
        console.log(m.supplier + ' 전화번호 없음 → skip');
        results.push({ supplier: m.supplier, ok: false, message: '전화번호 없음' });
        실패.push(m.supplier + ': 전화번호 없음');
        return;
      }
      const r = sendFoodSms(phone, m.body, m.channel, m.제목);
      results.push({ supplier: m.supplier, ok: r.ok, channel: m.channel });
      if (!r.ok) { 실패.push(m.supplier + ': ' + r.message); if (r.모름) 모름 = true; 발주줄실패_(SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.FOOD.SHEET_NAME), m.줄); }
    });

    if (실패.length) {
      if (주류들.length && !모름) PropertiesService.getScriptProperties().setProperty('주류최근', JSON.stringify(앞주류));   // 실패했으면 다시 누를 수 있게 앞 상태로
      alertFailure(
        '식자재 발주 발송 실패 (' + 실패.length + '/' + msgs.length + '건)',
        buildFoodOwnerSummary(msgs),
        실패.join(' / ')
      );
      return jsonResponse({ ok: false, results: results, failed: 실패 });
    }

    console.log('식자재 발주 즉시 발송 완료: ' + dateStr);
    return jsonResponse({ ok: true, results: results });
  }
}


// ── 화요일 20:30 식자재 트리거 설정 ──────────────────────────
// Returns: true = 예약 완료 / false = 예약 시각이 이미 지나 예약할 수 없음
function scheduleFoodTrigger(now) {
  // 기존 트리거 중복 제거
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'sendPendingFoodOrder') ScriptApp.deleteTrigger(t);
  });

  // [v2.2] 달력상의 오늘이 아니라 영업일 기준으로 화요일을 찾는다.
  //        화요일 00:35 은 월요일 영업분이므로 "다음 날(화요일) 20:30" 이 맞다.
  //        예전 코드는 now.getDay() 를 써서 이때 화요일(2)로 보고
  //        그날 20:30 으로 잡았는데, 그건 우연히 맞았을 뿐 의미가 달랐다.
  const bizNow      = getBusinessDate(now);
  const triggerTime = new Date(bizNow);
  if (bizNow.getDay() === 1) triggerTime.setDate(bizNow.getDate() + 1); // 월요일 영업분 → 화요일
  triggerTime.setHours(20, 30, 0, 0);

  // 예약 시각이 이미 지났으면 트리거를 걸 수 없다 (예: 화요일 21시 발주).
  if (triggerTime.getTime() <= now.getTime()) {
    console.log('식자재 예약 시각이 이미 지남 → 예약 불가 (' + triggerTime + ')');
    return false;
  }

  ScriptApp.newTrigger('sendPendingFoodOrder').timeBased().at(triggerTime).create();
  console.log('식자재 발주 트리거 설정: ' + triggerTime);
  return true;
}


// ── 식자재 예약 저장 ──────────────────────────────────────────
function savePendingFoodOrder(msgs, dateStr) {
  // 26-12-26 앞 예약이 남아 있으면 이어 붙임 — 전에는 덮어써서 앞 것이 사라졌음 (고기 예약과 같은 병 · 12/23)
  const P = PropertiesService.getScriptProperties(); let 앞 = []; try { 앞 = (JSON.parse(P.getProperty('PENDING_FOOD_ORDER') || 'null') || {}).msgs || []; } catch (e) {}
  P.setProperty('PENDING_FOOD_ORDER', JSON.stringify({ msgs: 앞.concat(msgs), dateStr: dateStr }));
}


// ── 화요일 20:30 자동 실행 (트리거 함수) ─────────────────────
function sendPendingFoodOrder() {
  const props = PropertiesService.getScriptProperties();
  const raw   = props.getProperty('PENDING_FOOD_ORDER');
  if (!raw) { console.log('예약된 식자재 발주 없음'); return; }

  const pending = JSON.parse(raw);
  props.deleteProperty('PENDING_FOOD_ORDER');

  const 실패 = [];
  pending.msgs.forEach(function(m) {
    const phone = String(CONFIG.FOOD.PHONES[m.supplier] || '').replace(/-/g, '');   // 🔴 26-10-15 등록 번호만 (보안 3-①)
    if (!phone) {
      console.log(m.supplier + ' 전화번호 없음 → skip');
      실패.push(m.supplier + ': 전화번호 없음');
      return;
    }
    const r = sendFoodSms(phone, m.body, m.channel, m.제목);
    if (!r.ok) 실패.push(m.supplier + ': ' + r.message);
  });

  // 실행된 트리거 자체 삭제
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'sendPendingFoodOrder') ScriptApp.deleteTrigger(t);
  });

  if (실패.length) {
    // 업체별로 메일이 쏟아지지 않게 한 통으로 모아서 보낸다
    alertFailure(
      '예약 식자재 발주 발송 실패 (' + 실패.length + '/' + pending.msgs.length + '건)',
      buildFoodOwnerSummary(pending.msgs),
      실패.join(' / ')
    );
    return;
  }

  console.log('화요일 예약 식자재 발주 발송 완료');
}


// ── 식자재 채널별 발송 라우터 ─────────────────────────────────
function sendFoodSms(to, body, channel, subject) {
  // KAKAO 채널은 알림톡 템플릿 없으므로 LMS로 대체
  if (channel === 'KAKAO') return sendSms(to, body, 'LMS', subject);
  return sendSms(to, body, channel || 'SMS', subject);
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑥ 목표재고 계산 / 공휴일 보정 (기존 그대로)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function getTargetWithHoliday(today, dayOfWeek) {
  const base = CONFIG.BAESEOK.TARGET_BY_DAY[dayOfWeek];
  if (checkUpcomingHoliday(today)) {
    console.log('공휴일 감지 → 목표재고 +1개 보정 (' + base + ' → ' + (base + 1) + ')');
    return base + 1;
  }
  return base;
}

function checkUpcomingHoliday(today) {
  if (CONFIG.HOLIDAY_API_KEY) {
    try {
      const year         = today.getFullYear();
      const month        = today.getMonth() + 1;
      const holidays     = getPublicHolidays(year, month);
      const nextMonth    = month === 12 ? 1 : month + 1;
      const nextYear     = month === 12 ? year + 1 : year;
      const holidaysNext = getPublicHolidays(nextYear, nextMonth);
      const all          = holidays.concat(holidaysNext);
      for (let i = 1; i <= 7; i++) {
        const d   = new Date(today);
        d.setDate(today.getDate() + i);
        const key = String(d.getFullYear()) +
          String(d.getMonth()+1).padStart(2,'0') +
          String(d.getDate()).padStart(2,'0');
        if (all.includes(key)) { console.log('공휴일 감지: ' + key); return true; }
      }
      return false;
    } catch (err) {
      console.log('공휴일 API 오류 → 주말 체크로 대체: ' + err.message);
    }
  }
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dow = tomorrow.getDay();
  return (dow === 5 || dow === 6);
}

function getPublicHolidays(year, month) {
  const url =
    'https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo' +
    '?serviceKey=' + encodeURIComponent(CONFIG.HOLIDAY_API_KEY) +
    '&solYear=' + year +
    '&solMonth=' + String(month).padStart(2,'0') +
    '&_type=json&numOfRows=50';
  const res   = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  const json  = JSON.parse(res.getContentText());
  const items = json?.response?.body?.items?.item;
  if (!items) return [];
  const list  = Array.isArray(items) ? items : [items];
  return list.map(function(item) { return String(item.locdate); });
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑦ 알림 트리거 (기존 그대로)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function sendOrderReminder() {
  const now       = new Date();
  const dayOfWeek = now.getDay();
  if (dayOfWeek === 6) { console.log('토요일 → 발주 알림 skip'); return; }
  if (dayOfWeek === 2) { console.log('화요일 (백석 휴무) → 발주 알림 skip'); return; }
  if (isTomorrowNoDelivery(now)) { console.log('내일 납품 없음 → 발주 알림 skip'); return; }

  const dateStr   = formatDate(now);
  const webAppUrl = ScriptApp.getService().getUrl();
  const r = sendAlimtalk(CONFIG.BAESEOK_ADMIN, CONFIG.KAKAO.TEMPLATES.ORDER_REMINDER, {
    '날짜' : dateStr,
    '링크' : webAppUrl,
  });
  // 알림이 안 오면 발주 자체를 잊어버린다. 이것도 알아야 한다.
  if (!r.ok) alertFailure('발주 알림 발송 실패', dateStr + ' 발주 알림', r.error);
}

function sendStockReminder() {
  const now       = new Date();
  const dayOfWeek = now.getDay();
  if (dayOfWeek === 6) { console.log('토요일 → 입고 알림 skip'); return; }
  if (isTomorrowNoDelivery(now)) { console.log('내일 납품 없음 → 입고 알림 skip'); return; }

  const dateStr   = formatDate(now);
  const webAppUrl = ScriptApp.getService().getUrl();
  const r = sendAlimtalk(CONFIG.BAESEOK_ADMIN, CONFIG.KAKAO.TEMPLATES.ORDER_REMINDER, {
    '날짜' : dateStr,
    '링크' : webAppUrl,
  });
  if (!r.ok) alertFailure('입고 알림 발송 실패', dateStr + ' 입고 알림', r.error);
}

function isTomorrowNoDelivery(today) {
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dow = tomorrow.getDay();
  if (dow === 0) return true;
  if (CONFIG.HOLIDAY_API_KEY) {
    try {
      const year     = tomorrow.getFullYear();
      const month    = tomorrow.getMonth() + 1;
      const holidays = getPublicHolidays(year, month);
      const key      = String(year) + String(month).padStart(2,'0') + String(tomorrow.getDate()).padStart(2,'0');
      if (holidays.includes(key)) { console.log('내일 공휴일: ' + key); return true; }
    } catch (err) { console.log('공휴일 API 오류: ' + err.message); }
  }
  return false;
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑧ Solapi 카카오 알림톡 발송 (기존 그대로)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//
// 반환값: { ok: true } 또는 { ok: false, error: '사유' }
//   예전에는 아무것도 돌려주지 않아서, 호출한 쪽이 실패를 알 방법이 없었다.
//   그래서 실패해도 다음 줄에서 "발송 완료" 를 찍어버렸다. (2026-08-11 사고)
//
function sendAlimtalk(to, templateId, variables) {
  if (!CONFIG.SOLAPI_API_KEY || !CONFIG.SOLAPI_API_SECRET) {
    return { ok: false, error: '솔라피 키 미설정 — 프로젝트 설정 > 스크립트 속성 확인' };
  }

  const date      = new Date().toISOString();
  const salt      = Utilities.getUuid();
  const signature = computeHmac(CONFIG.SOLAPI_API_SECRET, date + salt);

  const fv = {};
  Object.keys(variables).forEach(function(k) {
    fv[k.startsWith('#{') ? k : '#{' + k + '}'] = variables[k];
  });
  console.log('전송 변수: ' + JSON.stringify(fv));

  const payload = {
    message: {
      to           : to,
      from         : CONFIG.SENDER_NUMBER,
      kakaoOptions : {
        pfId       : CONFIG.KAKAO.PFID,
        templateId : templateId,
        variables  : fv,
      }
    }
  };

  try {
    const res = UrlFetchApp.fetch('https://api.solapi.com/messages/v4/send', {
      method             : 'post',
      contentType        : 'application/json',
      headers            : {
        'Authorization' : 'HMAC-SHA256 apiKey=' + CONFIG.SOLAPI_API_KEY + ', date=' + date + ', salt=' + salt + ', signature=' + signature
      },
      payload            : JSON.stringify(payload),
      muteHttpExceptions : true,
    });

    const result = JSON.parse(res.getContentText());
    if (result.errorCode) {
      console.log('알림톡 오류: ' + JSON.stringify(result));
      return { ok: false, error: (result.errorMessage || result.errorCode) };
    }
    console.log('알림톡 발송완료 → ' + to + ' | ' + templateId);
    return { ok: true };

  } catch (err) {
    console.log('알림톡 예외: ' + err.message);
    return { ok: false, 모름: true, error: err.message };   // 모름 = 거절이 아니라 답을 못 받음 (갔을 수도 있음)
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑨ [v2.0] Solapi SMS / LMS 발송 (식자재 발주용)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⚠️ subject(제목) — LMS 에서만 씁니다   2026-09-29
//
//  사장님 지적: 문자가 이렇게 왔습니다
//
//     [백석점 발주 9/27(일)] 부추 3, 양파, 라        ← 제목 (앞부분이 잘림)
//     [Web발신]
//     [백석점 발주 9/27(일)] 부추 3, 양파, 라면, …   ← 본문
//
//  제목을 안 주면 **솔라피가 본문 앞부분을 잘라 제목으로 씁니다.**
//  그래서 같은 글이 두 번 보이고 지저분했습니다.
//
//  ⚠️ 제목은 40바이트까지입니다. 넘으면 솔라피가 거절합니다.
//  ⚠️ SMS 에는 제목이 없습니다. 그래서 SMS 일 때는 본문에 머리글을 넣습니다.
function sendSms(to, text, type, subject) {
  // type 미지정이면 바이트 수로 자동 판단
  if (!type) type = getByteLen(text) > CONFIG.FOOD.SMS_MAX_BYTES ? 'LMS' : 'SMS';

  const date = new Date().toISOString();
  const salt = Utilities.getUuid();
  const sig  = computeHmac(CONFIG.SOLAPI_API_SECRET, date + salt);

  const payload = {
    message: {
      to   : to.replace(/-/g, ''),
      from : CONFIG.SENDER_NUMBER,
      text : text,
      type : type,
    }
  };

  // ⚠️ LMS 일 때만. SMS 에 subject 를 넣으면 솔라피가 거절합니다.
  if (type === 'LMS' && subject) {
    let s = String(subject);
    while (getByteLen(s) > 40) s = s.slice(0, -1);   // 40바이트로 자릅니다
    payload.message.subject = s;
  }

  try {
    const res = UrlFetchApp.fetch('https://api.solapi.com/messages/v4/send', {
      method             : 'post',
      contentType        : 'application/json',
      headers            : {
        'Authorization' : 'HMAC-SHA256 apiKey=' + CONFIG.SOLAPI_API_KEY + ', date=' + date + ', salt=' + salt + ', signature=' + sig
      },
      payload            : JSON.stringify(payload),
      muteHttpExceptions : true,
    });
    const result = JSON.parse(res.getContentText());
    if (result.errorCode) {
      console.log('SMS 오류 [' + to + '] ' + JSON.stringify(result));
      return { ok: false, message: result.errorCode };
    }
    console.log('SMS 발송완료 → ' + to + ' (' + type + ')');
    return { ok: true };
  } catch (err) {
    console.log('SMS 예외: ' + err.message);
    return { ok: false, 모름: true, message: err.message };   // 모름 = 거절이 아니라 답을 못 받음 (갔을 수도 있음 → 같은 것 막기를 풀지 않음)
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑩ 스프레드시트 기록
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📅 26-10-14 사장님: 「고기 요일 … 쓰고 있는 것과 연육 완료, 연육 중 … 여기서 요일도 체크하게끔 … 요일만 체크해도 대강 어느 정도인지 아니까」
//    앱이 {use:['월'], done:['월','화'], ing:['수']} 를 보내면 「쓰는것 월 · 연육완료 월,화 · 연육중 수」 한 줄로 O칸에
// 사장님 발주 알림톡의 숫자 옆에 「 (화·수)」 — 26-10-14 「사장이 받는 발주에 요일 정리까지 해서 보내줄 수 있나」
//    ⚠️ 업체 알림톡(VENDOR_ORDER)에는 안 넣습니다
function 요일괄호_(d, k) {
  const a = ((d || {})[k] || []).filter(Boolean);
  return a.length ? ' (' + a.join('·') + ')' : '';
}
function 고기요일글_(d) {
  if (!d) return '';
  const 이름 = { use: '쓰는것', done: '연육완료', ing: '연육중' };
  return ['use', 'done', 'ing'].filter(function (k) { return (d[k] || []).filter(Boolean).length; })
    .map(function (k) { return 이름[k] + ' ' + d[k].filter(Boolean).join(','); }).join(' · ');
}
function logOrderToSheet(dateStr, gcUse, gcDone, gcIng, total, target, gcOrder, dc, mc, extras, isMondayDelay, 요일, 계산) {
  const ss    = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CONFIG.SHEET_ORDER) || ss.insertSheet(CONFIG.SHEET_ORDER);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['날짜','지점','쓰는것','연육완료','연육중','현재고','목표','발주(곱창)','대창','막창','추가주문','비고']);
  }
  const baseTarget  = CONFIG.BAESEOK.TARGET_BY_DAY[new Date().getDay()];
  const holidayNote = target > baseTarget ? '연휴보정' : '-';
  const delayNote   = isMondayDelay ? ' (휴무 지연발송)' : '';
  // [v5.1] M 상태(정정되면 「대체됨」) · N 보낸 시각 — 매장앱이 두 폰에서 같이 봅니다
  // ⚠️ O칸 = 고기 요일 (26-10-14) · 앞 칸들은 그대로 (손익·meatToday 가 읽는 자리)
  sheet.appendRow([dateStr,'백석점',gcUse,gcDone,gcIng,total,target,gcOrder,dc,mc,extras.join(', '),holidayNote+delayNote+(계산 ? ' ' + 계산 : ''),'',보낸시각_(),요일 || '']);
  return sheet.getLastRow();
}

function logStockToSheet(dateStr, gc, dc, mc, bs, extras) {
  const ss    = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CONFIG.SHEET_STOCK) || ss.insertSheet(CONFIG.SHEET_STOCK);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['날짜','지점','곱창 입고','대창 입고','막창 입고','박스 입고','기타']);
  }
  // [v5.1] H 상태 · I 보낸 시각 — ⚠️ 손익 GAS 는 A~G 만 읽습니다. 뒤에 붙여서 영향 없음
  sheet.appendRow([dateStr,'백석점',gc,dc,mc,bs,extras.join(', '),'',보낸시각_()]);
  return sheet.getLastRow();
}

// [v2.0] 식자재 발주 기록
/* 📵 26-12-29 문자가 안 간 줄 I칸 「발송실패」 — 손익이 이 줄을 원가에서 뺌 (원당과 같음 · 안 적으면 다시 보냈을 때 두 번 잡힘) */
function 발주줄실패_(sheet, 줄) {
  try { if (!줄) return; if (String(sheet.getRange(1, 9).getValue() || '') === '') sheet.getRange(1, 9).setValue('발송'); sheet.getRange(줄, 9).setValue('발송실패'); }
  catch (e) { console.log('발송실패 표시 못 함: ' + e.message); }
}
function logFoodOrderToSheet(dateStr, msgs, delayed) {
  try {
    const ss    = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    let sheet   = ss.getSheetByName(CONFIG.FOOD.SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.FOOD.SHEET_NAME);
      sheet.appendRow(['날짜', '지점', '업체', '발주항목', '채널', '즉시/예약']);
      sheet.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#ede9fe');
    }
    msgs.forEach(function(m) {
      sheet.appendRow([
        dateStr, '백석점', m.supplier,
        (m.items ? m.items.join(', ') : m.body), m.channel,
        delayed ? '예약(화20:30)' : '즉시',
      ]);
      if (m.실패) 발주줄실패_(sheet, sheet.getLastRow());
      else m.줄 = sheet.getLastRow();
    });
  } catch (err) {
    console.log('식자재 시트 기록 오류: ' + err.message);
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑪ 테스트 함수
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ★ 코드 교체 후 가장 먼저 실행 — 스크립트 속성에 키가 들어있는지 확인
function checkSolapiKeys() {
  const k = CONFIG.SOLAPI_API_KEY;
  const s = CONFIG.SOLAPI_API_SECRET;
  console.log('SOLAPI_API_KEY    : ' + (k ? '설정됨 (' + k.length + '자, 앞4자 ' + k.slice(0, 4) + ')' : '❌ 비어있음'));
  console.log('SOLAPI_API_SECRET : ' + (s ? '설정됨 (' + s.length + '자)' : '❌ 비어있음'));
  if (!k || !s) {
    console.log('\n👉 프로젝트 설정(⚙️) → 맨 아래 스크립트 속성 → 스크립트 속성 추가');
    console.log('   SOLAPI_API_KEY / SOLAPI_API_SECRET 두 개를 등록하세요.');
    return;
  }
  console.log('\n✅ 키 정상. testFailureAlert() 로 실패 알림도 확인해 보세요.');
}

// ★ 실패 알림이 실제로 오는지 테스트 (메일 1통 + 발송실패 시트 1줄)
function testFailureAlert() {
  alertFailure('테스트 알림', '곱창 2개 / 대창 1개 (테스트)', '이건 테스트입니다 — 무시하세요');
  console.log('→ ' + CONFIG.OWNER_EMAIL + ' 메일함과 「발송실패」 시트를 확인하세요.');
}

// 기존 — 카카오 알림톡 테스트
function testAlimtalk() {
  sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
    '날짜'     : '26.04.26(토)',
    '쓰는것'   : '1.5',
    '연육완료' : '0.5',
    '연육중'   : '0.5',
    '목표'     : '3',
    '발주요약' : '곱창 2개 / 대창 1개',
  });
}

// 기존 — 예약 발주 테스트
function testMondayDelayOrder() {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('PENDING_MONDAY_ORDER', JSON.stringify({
    dateStr      : formatDate(new Date()),
    orderSummary : '곱창 2개 (테스트)',
  }));
  console.log('테스트 예약 저장 완료 → sendPendingMondayOrder() 실행하여 확인');
}

// [v2.1] 휴무일 판정 테스트
function testIsClosedDay() {
  const d = new Date();
  console.log('오늘: ' + formatDate(d) + ' / 우리휴무:' + isOurClosedDay(d) + ' 고기업체휴무:' + isMeatVendorClosed(d));
  const t = new Date(d);
  t.setDate(d.getDate() + 1);
  console.log('내일: ' + formatDate(t) + ' / 우리휴무:' + isOurClosedDay(t) + ' 고기업체휴무:' + isMeatVendorClosed(t));
}

// [v2.0] 식자재 SMS 발송 테스트 (사장님 번호로)
function testFoodSms() {
  const r = sendSms(
    CONFIG.OWNER_NUMBER,
    '[테스트] 백석점 식자재발주\n미락: 양파 2, 부추 1\n네이버: 들기름, 쌀'
  );
  console.log('식자재 SMS 테스트 결과: ' + JSON.stringify(r));
}

// [v2.0] 식자재 화요일 예약 발송 시뮬레이션
function testFoodDelayOrder() {
  savePendingFoodOrder([
    { supplier:'미락',   items:['양파 2','부추 1'], body:'[백석점 발주 테스트]\n양파 2, 부추 1', channel:'SMS', phone:'' },
    { supplier:'네이버', items:['들기름','쌀'],     body:'[백석점 발주 테스트]\n들기름, 쌀',    channel:'SMS', phone:'' },
  ], formatDate(new Date()));
  console.log('식자재 예약 저장 완료 → sendPendingFoodOrder() 수동 실행으로 발송 테스트 가능');
}

// [v2.0] 예약 저장 내용 확인
function checkPendingFoodOrder() {
  const raw = PropertiesService.getScriptProperties().getProperty('PENDING_FOOD_ORDER');
  console.log(raw ? '저장된 식자재 발주: ' + raw : '저장된 식자재 발주 없음');
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑫ 유틸
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function buildFoodOwnerSummary(msgs) {
  return msgs.map(function(m) {
    return m.supplier + ': ' + (m.items ? m.items.join(', ') : m.body);
  }).join('\n');
}

// [v2.0] 바이트 길이 계산 (SMS 한글 90바이트 기준)
function getByteLen(str) {
  let n = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    n += c <= 0x7F ? 1 : c <= 0x7FF ? 2 : 3;
  }
  return n;
}

function computeHmac(secret, data) {
  const hash = Utilities.computeHmacSha256Signature(
    Utilities.newBlob(data).getBytes(),
    Utilities.newBlob(secret).getBytes()
  );
  return hash.map(function(b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function formatDate(d) {
  const days = ['일','월','화','수','목','금','토'];
  return String(d.getFullYear()).slice(2) + '.' +
    String(d.getMonth()+1).padStart(2,'0') + '.' +
    String(d.getDate()).padStart(2,'0') + '(' + days[d.getDay()] + ')';
}

function pad(val, len) {
  let s = String(val);
  while (s.length < len) s = ' ' + s;
  return s;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


// ════════════════════════════════════════════════════════════
// 🧹 10/1 고기 입고 중복 정리 (2026-10-02)
//   10/1 백석 입고가 같은 내용으로 4줄 → 손익 고기값 1,800,000 (실제 450,000)
//   ⚠️ 지우지 않습니다. 첫 줄만 두고 나머지 H열에 「대체됨」 → 손익 새벽 2시 계산이 그 줄을 뺍니다
//   ⚠️ 범위를 못 박았습니다: 날짜 26.10.01 · 백석점 · 내용이 첫 줄과 완전히 같은 줄만
// ════════════════════════════════════════════════════════════
function 입고중복_1001_미리보기() { 입고중복_1001_(true); }
function 입고중복_1001_적용()     { 입고중복_1001_(false); }
function 입고중복_1001_(dryRun) {
  const 날짜 = '26.10.01(목)';
  const sh = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_STOCK);
  const v = sh.getRange(1, 1, sh.getLastRow(), 9).getValues();
  let 첫 = null, n = 0;
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][0]).trim() !== 날짜 || String(v[i][1]).trim() !== '백석점') continue;
    if (String(v[i][7]).trim() === '대체됨') continue;
    const 내용 = v[i].slice(2, 7).join('|');
    Logger.log((i + 1) + '행  ' + 내용);
    if (첫 === null) { 첫 = 내용; Logger.log('   → 남김'); continue; }
    if (내용 !== 첫) { Logger.log('   → 내용이 달라서 그대로 둠'); continue; }
    n++;
    if (!dryRun) sh.getRange(i + 1, 8).setValue('대체됨');
    Logger.log('   → ' + (dryRun ? '대체됨으로 바꿀 것' : '대체됨으로 바꿈'));
  }
  Logger.log((dryRun ? '[미리보기] ' : '[적용] ') + n + '줄');
}


// ═══════════════════════════════════════════════════════════════
//  🍶 주류 — 두 폰 공유 (26-10-04)
//  사장님: 「식자재발주 > 주류 부분만 공유가 안 됨. a폰 미락 · b폰 주류 잔여박스와 음료수 → b폰에서 발주
//          → 3개 다 들어갔는데 a폰에는 미락·음료수만 보이고 주류는 안 보임. 체크도 안 되어 있어」
//  원인  주류는 바구니(발주바구니 시트)를 안 씁니다 — 「남은 박스」를 적으면 앱이 시킬 개수를 계산하는 방식이라
//        CART_SKIP 에 들어 있고, 발주도 food_order 로 따로 나갑니다. 그래서 입력·체크·「보냄」이 그 폰에만 있었습니다
//  해결  남은 박스 · 체크 · 보낸 시각을 스크립트 속성에 영업일별로 둡니다 (getCart 가 liquor 로 같이 돌려줌)
//  ⚠️ 바구니 시트에 넣지 않습니다 — sendCartDue 가 주류를 문자로 보내 버릴 수 있음 (CART_SKIP 이유)
// ═══════════════════════════════════════════════════════════════
function 주류키_(date) { return 'LIQUOR_' + date; }
function 주류상태_(date) {
  try { const v = PropertiesService.getScriptProperties().getProperty(주류키_(date)); return v ? JSON.parse(v) : { stock: {}, checks: {} }; }
  catch (e) { return { stock: {}, checks: {} }; }
}
function 주류저장_(date, patch) {
  const lock = LockService.getScriptLock(); try { lock.waitLock(10000); } catch (e) {}
  try {
    const cur = patch.reset ? { stock: {}, checks: {} } : 주류상태_(date);
    Object.keys(patch.stock || {}).forEach(function (k) { const v = patch.stock[k]; if (v === null || v === '') delete cur.stock[k]; else cur.stock[k] = v; });
    Object.keys(patch.checks || {}).forEach(function (k) { if (patch.checks[k]) cur.checks[k] = true; else delete cur.checks[k]; });
    if (patch.sent) cur.sent = patch.sent;
    cur.at = Utilities.formatDate(new Date(), 'Asia/Seoul', 'HH:mm:ss'); if (patch.device) cur.device = patch.device;
    PropertiesService.getScriptProperties().setProperty(주류키_(date), JSON.stringify(cur));
    // 지난 영업일 것은 정리 (속성 칸이 쌓이지 않게) — 7일 지난 것만
    const props = PropertiesService.getScriptProperties().getKeys().filter(function (k) { return k.indexOf('LIQUOR_') === 0 && k < 주류키_(formatDate(new Date(Date.now() - 7 * 864e5))); });
    props.forEach(function (k) { PropertiesService.getScriptProperties().deleteProperty(k); });
    return cur;
  } finally { try { lock.releaseLock(); } catch (e) {} }
}
function 주류설정_(data) {
  const date = formatDate(getBusinessDate(new Date()));
  const cur = 주류저장_(date, { stock: data.stock || {}, checks: data.checks || {}, device: data.device || '' });
  return jsonResponse({ ok: true, liquor: cur });
}

// ══════════════════════════════════════════════════════════
//  🔄 옛 판 깨우기 (26-10-09)
//
//  사장님: 「알아서 업데이트 할 수 있게 할 수는 없나?」
//  10/8 마감한 아이폰(78mn · 정성훈 님 폰으로 보임)이 며칠째 옛 판 — 이름 빈칸 · 마감 알림 안 감
//  옛 판에는 「새 판 확인」이 켤 때 한 번뿐이라 앱 안에서는 못 고칩니다.
//  → 모든 판이 15초마다 부르는 바구니(action=cart) 답 뒤에 한 줄을 붙입니다:
//     그 폰의 APP_VERSION 이 최소판보다 낮고, 창이 안 열려 있으면 새로고침 (10분에 한 번만 — 헛돌기 막기)
//  ⚠️ 옛 발주앱(food.html)은 APP_VERSION 이 없어 아무 일도 안 합니다
//  ⚠️ 직원앱을 올릴 때마다 최소판을 올릴 필요는 없습니다. v16 부터는 앱이 스스로 확인합니다
// ══════════════════════════════════════════════════════════
function 옛판깨우기_() {
  const 최소판_ = '2026-10-09-v16';   // ⚠️ 함수 밖 const 로 두면 doGet 안에 끼어 「before initialization」 (26-10-09 실제로 남)
  return ';(function(){try{if(typeof APP_VERSION==="string"&&APP_VERSION<"' + 최소판_ + '"){' +
    'var o=document.getElementById("ov");if(o&&o.classList.contains("show"))return;' +
    'var k="store-wake",t=+(localStorage.getItem(k)||0);if(Date.now()-t<6e5)return;' +
    'localStorage.setItem(k,Date.now());try{flushChecks();flushCart();}catch(e){}setTimeout(function(){location.reload();},900);}}catch(e){}})();';
}



// 🔎 26-10-28 발주·입고·실패 기록 맨 아래 n줄 + 걸려 있는 고기 예약 (읽기만)
function 발주기록보기_(n) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID), tz = Session.getScriptTimeZone();
  const 끝줄 = function (이름, 칸) {
    const sh = ss.getSheetByName(이름); if (!sh || sh.getLastRow() < 2) return [];
    const k = Math.min(n, sh.getLastRow() - 1);
    return sh.getRange(sh.getLastRow() - k + 1, 1, k, Math.min(칸, sh.getLastColumn())).getDisplayValues();
  };
  const 예약 = PropertiesService.getScriptProperties().getProperty('PENDING_MONDAY_ORDER');
  return {
    공휴일: 공휴일목록_(),   // 사장앱 서버(곱창 계산)가 같은 목록을 씀
    ok: true, now: Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm'),
    발주기록: 끝줄(CONFIG.SHEET_ORDER, 15), 입고기록: 끝줄(CONFIG.SHEET_STOCK, 9), 발송실패: 끝줄('발송실패', 6),
    고기예약: 예약 ? JSON.parse(예약) : null,
    트리거: ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); })
  };
}
