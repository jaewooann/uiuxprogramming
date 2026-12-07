// Tabs
function initTabs(tabList) {
  const tabs = tabList.querySelectorAll('[role="tab"]');

  function selectTab(index) {
    for (let i = 0; i < tabs.length; i++) {
      const selected = i === index;
      const panel = document.getElementById(tabs[i].getAttribute('aria-controls'));
      tabs[i].setAttribute('aria-selected', String(selected));
      if (selected) {
        tabs[i].removeAttribute('tabindex');
      } else {
        tabs[i].setAttribute('tabindex', '-1');
      }
      panel.hidden = !selected;
    }
  }

  for (let i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      selectTab(i);
    });

    tabs[i].addEventListener('keydown', function (event) {
      let next = -1;
      if (event.key === 'ArrowRight') {
        next = (i + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        next = (i - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        next = 0;
      } else if (event.key === 'End') {
        next = tabs.length - 1;
      }

      if (next !== -1) {
        event.preventDefault();
        selectTab(next);
        tabs[next].focus();
      }
    });
  }
}

// Accordion
function setAccordionItem(trigger, open) {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
}

function initAccordion(accordion) {
  const triggers = accordion.querySelectorAll('.accordion-trigger');
  const toggleAllButton = accordion.querySelector('.accordion-toggle-all');

  function isAllOpen() {
    for (let i = 0; i < triggers.length; i++) {
      if (triggers[i].getAttribute('aria-expanded') !== 'true') {
        return false;
      }
    }
    return true;
  }

  function updateToggleAll() {
    if (toggleAllButton) {
      toggleAllButton.textContent = isAllOpen() ? '모두 접기' : '모두 펼치기';
    }
  }

  for (let i = 0; i < triggers.length; i++) {
    triggers[i].addEventListener('click', function () {
      const open = triggers[i].getAttribute('aria-expanded') === 'true';
      setAccordionItem(triggers[i], !open);
      updateToggleAll();
    });
  }

  if (toggleAllButton) {
    toggleAllButton.addEventListener('click', function () {
      const open = !isAllOpen();
      for (let i = 0; i < triggers.length; i++) {
        setAccordionItem(triggers[i], open);
      }
      updateToggleAll();
    });
  }
}

// Modal
let modalTrigger = null;
let modalFallbackFocus = null;

function openModal(modal, trigger, fallbackFocus) {
  modalTrigger = trigger;
  modalFallbackFocus = fallbackFocus || null;
  modal.showModal();
}

function closeModal(modal) {
  if (modal.open) {
    modal.close();
  }
}

function handleModalClose() {
  if (modalTrigger && modalTrigger.getClientRects().length > 0) {
    modalTrigger.focus();
  } else if (modalFallbackFocus) {
    modalFallbackFocus.focus();
  }
  modalTrigger = null;
  modalFallbackFocus = null;
}

const modals = document.querySelectorAll('.modal');
for (let i = 0; i < modals.length; i++) {
  modals[i].addEventListener('close', handleModalClose);
  modals[i].addEventListener('click', function (event) {
    if (event.target === modals[i]) {
      closeModal(modals[i]);
    }
  });
}

document.addEventListener('click', function (event) {
  const openButton = event.target.closest('[data-modal-open]');
  if (openButton) {
    openModal(document.getElementById(openButton.dataset.modalOpen), openButton);
    return;
  }

  const closeButton = event.target.closest('[data-modal-close]');
  if (closeButton) {
    closeModal(closeButton.closest('.modal'));
  }
});

const tabLists = document.querySelectorAll('[role="tablist"]');
for (let i = 0; i < tabLists.length; i++) {
  initTabs(tabLists[i]);
}

const accordions = document.querySelectorAll('.accordion');
for (let i = 0; i < accordions.length; i++) {
  initAccordion(accordions[i]);
}

// Navigation
const siteHeader = document.querySelector('.site-header');
const menuButton = document.querySelector('#menu-btn');
const mainMenu = document.querySelector('#main-menu');
const menuLinks = document.querySelectorAll('.menu a');
const mobileQuery = window.matchMedia('(max-width: 768px)');

function setCurrentMenu(id) {
  for (let i = 0; i < menuLinks.length; i++) {
    if (menuLinks[i].getAttribute('href') === '#' + id) {
      menuLinks[i].setAttribute('aria-current', 'page');
    } else {
      menuLinks[i].removeAttribute('aria-current');
    }
  }
}

function updateCurrentMenu() {
  const offset = Math.max(siteHeader.offsetHeight + 20, window.innerHeight / 3);
  let currentId = menuLinks[0].getAttribute('href').slice(1);

  for (let i = 0; i < menuLinks.length; i++) {
    const id = menuLinks[i].getAttribute('href').slice(1);
    const section = document.getElementById(id);
    if (section.getBoundingClientRect().top <= offset) {
      currentId = id;
    }
  }

  const pageBottom = window.innerHeight + window.scrollY;
  if (pageBottom >= document.documentElement.scrollHeight - 2) {
    currentId = menuLinks[menuLinks.length - 1].getAttribute('href').slice(1);
  }

  setCurrentMenu(currentId);
}

function openMenu() {
  mainMenu.classList.add('open');
  menuButton.textContent = '메뉴 닫기';
  menuButton.setAttribute('aria-expanded', 'true');
}

function closeMenu() {
  mainMenu.classList.remove('open');
  menuButton.textContent = '메뉴 열기';
  menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', function () {
  if (mainMenu.classList.contains('open')) {
    closeMenu();
  } else {
    openMenu();
  }
});

for (let i = 0; i < menuLinks.length; i++) {
  menuLinks[i].addEventListener('click', closeMenu);
}

mobileQuery.addEventListener('change', closeMenu);
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && mainMenu.classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});
window.addEventListener('scroll', updateCurrentMenu);
window.addEventListener('hashchange', updateCurrentMenu);
window.addEventListener('resize', updateCurrentMenu);
window.addEventListener('load', updateCurrentMenu);
updateCurrentMenu();

// Join flow
const form = document.querySelector('#join-form');
const steps = document.querySelectorAll('.step');
const stepItems = document.querySelectorAll('.step-list li');
const nameInput = document.querySelector('#name');
const daySelect = document.querySelector('#day');
const paceRadios = document.querySelectorAll('input[name="pace"]');
const nameMessage = document.querySelector('#name-message');
const choiceMessage = document.querySelector('#choice-message');
const doneMessage = document.querySelector('#done-message');
const submitMessage = document.querySelector('#submit-message');
const draftNotice = document.querySelector('#draft-notice');
const myApply = document.querySelector('#my-apply');
const myApplyList = document.querySelector('#my-apply-list');
const joinTools = document.querySelector('#join-tools');
const joinResetButton = document.querySelector('#join-reset-btn');
const resetModal = document.querySelector('#reset-modal');

const DRAFT_STORAGE_KEY = 'dongnerunJoinDraft';
const APPLICATION_STORAGE_KEY = 'dongnerunApplications';

let currentStep = 0;

function showStep(index) {
  steps[currentStep].classList.remove('active');
  stepItems[currentStep].classList.remove('current');
  stepItems[currentStep].removeAttribute('aria-current');
  steps[index].classList.add('active');
  stepItems[index].classList.add('current');
  stepItems[index].setAttribute('aria-current', 'step');
  currentStep = index;
}

function goToStep(index) {
  showStep(index);
  draftNotice.textContent = '';
  clearMessage(submitMessage);
  steps[index].querySelector('h3').focus();
}

function showMessage(target, text, type) {
  target.textContent = '';
  target.className = 'message ' + type;

  let icon = '';
  if (type === 'error') {
    icon = '⚠';
  } else if (type === 'success') {
    icon = '✓';
  }
  if (icon !== '') {
    const span = document.createElement('span');
    span.className = 'icon';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = icon;
    target.appendChild(span);
  }
  target.appendChild(document.createTextNode(text));
}

function setInvalid(input, invalid) {
  input.classList.toggle('input-error', invalid);
  if (invalid) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
}

function clearMessage(target) {
  target.textContent = '';
  target.className = 'message';
}

function getPace() {
  for (let i = 0; i < paceRadios.length; i++) {
    if (paceRadios[i].checked) {
      return paceRadios[i].value;
    }
  }
  return '';
}

// Step 2: name
function handleNameInput() {
  const name = nameInput.value.trim();
  // Show an error only after the next button was blocked
  const type = nameInput.classList.contains('input-error') ? 'error' : 'info';

  if (name === '') {
    showMessage(nameMessage, '이름을 입력해주세요.', type);
  } else if (name.length < 2) {
    showMessage(nameMessage, '이름은 2글자 이상 입력해주세요.', type);
  } else {
    showMessage(nameMessage, name + '님, 반가워요! 다음 단계 버튼을 눌러주세요.', 'info');
    setInvalid(nameInput, false);
  }
}

function handleNameNext() {
  const name = nameInput.value.trim();

  if (name.length < 2) {
    showMessage(
      nameMessage,
      '이름 입력칸에 2글자 이상 입력한 뒤 다음 단계 버튼을 눌러주세요.',
      'error',
    );
    setInvalid(nameInput, true);
    nameInput.focus();
    return;
  }

  goToStep(2);
}

// Step 3: day and pace
function getDayText() {
  return daySelect.options[daySelect.selectedIndex].textContent;
}

function handleDayChange() {
  if (daySelect.value === '') {
    showMessage(choiceMessage, '참가 요일을 선택해주세요.', 'error');
  } else {
    showMessage(choiceMessage, getDayText() + ' 러닝을 선택했어요.', 'success');
    setInvalid(daySelect, false);
  }
}

function handlePaceChange() {
  showMessage(choiceMessage, getPace() + '을 선택했어요.', 'success');
}

function handleChoiceNext() {
  const day = daySelect.value;
  const pace = getPace();

  if (day === '' && pace === '') {
    showMessage(
      choiceMessage,
      '참가 요일과 페이스 그룹을 모두 선택한 뒤 다음 단계 버튼을 눌러주세요.',
      'error',
    );
  } else if (day === '') {
    showMessage(choiceMessage, '참가 요일 목록에서 요일을 선택해주세요.', 'error');
  } else if (pace === '') {
    showMessage(choiceMessage, '페이스 그룹 중 하나를 선택해주세요.', 'error');
  }

  if (day === '') {
    setInvalid(daySelect, true);
    daySelect.focus();
  } else if (pace === '') {
    paceRadios[0].focus();
  }
  if (day === '' || pace === '') {
    return;
  }

  fillConfirm();
  goToStep(3);
}

// Step 3: pace check
const paceCheck = document.querySelector('#pace-check');
const paceOpenButton = document.querySelector('#pace-open-btn');
const distanceInput = document.querySelector('#run-distance');
const timeInput = document.querySelector('#run-time');
const paceResult = document.querySelector('#pace-result');
const paceApplyButton = document.querySelector('#pace-apply-btn');

let recommendedGroup = '';
let calculatedPace = '';
let myPace = '';

function openPaceCheck() {
  paceCheck.classList.add('open');
  paceOpenButton.classList.add('hidden');
  distanceInput.focus();
}

function closePaceCheck() {
  paceCheck.classList.remove('open');
  paceOpenButton.classList.remove('hidden');
}

function hideRecommend() {
  recommendedGroup = '';
  calculatedPace = '';
  paceApplyButton.classList.remove('show');
}

function formatPace(minutesPerKm) {
  let minutes = Math.floor(minutesPerKm);
  let seconds = Math.round((minutesPerKm - minutes) * 60);

  if (seconds === 60) {
    minutes = minutes + 1;
    seconds = 0;
  }

  return '1km당 ' + minutes + '분 ' + seconds + '초';
}

function calculatePace() {
  hideRecommend();

  if (distanceInput.value === '' || timeInput.value === '') {
    showMessage(
      paceResult,
      '거리와 시간을 모두 숫자로 입력한 뒤 페이스 계산하기를 눌러주세요.',
      'error',
    );
    return;
  }

  const distance = Number(distanceInput.value);
  const time = Number(timeInput.value);

  if (distance <= 0 || time <= 0) {
    showMessage(paceResult, '거리와 시간은 0보다 큰 숫자로 입력해주세요.', 'error');
    return;
  }

  const pace = time / distance;

  if (distance > 42.195 || pace < 3) {
    showMessage(
      paceResult,
      '추천할 수 있는 그룹을 찾지 못했어요. 거리와 시간이 맞는지 다시 확인하거나, 취소하고 그룹을 직접 선택해주세요.',
      'error',
    );
    return;
  }

  if (pace <= 6.5 && distance >= 5) {
    recommendedGroup = '중급 그룹';
  } else {
    recommendedGroup = '초보 그룹';
  }
  calculatedPace = formatPace(pace);

  showMessage(
    paceResult,
    '내 페이스는 ' + calculatedPace + '예요. ' + recommendedGroup + '을 추천해요.',
    'success',
  );
  paceApplyButton.textContent = recommendedGroup + '으로 선택하기';
  paceApplyButton.classList.add('show');
}

function handlePaceInput() {
  if (recommendedGroup !== '') {
    hideRecommend();
    showMessage(
      paceResult,
      '입력값이 바뀌었어요. 페이스 계산하기를 다시 눌러주세요.',
      'info',
    );
  }
}

function applyPace() {
  for (let i = 0; i < paceRadios.length; i++) {
    if (paceRadios[i].value === recommendedGroup) {
      paceRadios[i].checked = true;
    }
  }
  myPace = calculatedPace;

  closePaceCheck();
  paceOpenButton.focus();
  showMessage(
    choiceMessage,
    '페이스 확인 결과에 따라 ' + recommendedGroup + '을 선택했어요.',
    'success',
  );
}

function cancelPaceCheck() {
  closePaceCheck();
  paceOpenButton.focus();

  if (getPace() === '') {
    showMessage(
      choiceMessage,
      '페이스 확인을 취소했어요. 페이스 그룹을 직접 선택해주세요.',
      'info',
    );
  } else {
    showMessage(
      choiceMessage,
      '페이스 확인을 취소했어요. 선택한 ' + getPace() + '은 그대로 유지돼요.',
      'info',
    );
  }
}

// Step 4: confirm
function fillConfirm() {
  document.querySelector('#confirm-name').textContent = nameInput.value.trim();
  document.querySelector('#confirm-day').textContent = getDayText();
  document.querySelector('#confirm-pace').textContent = getPace();

  if (myPace === '') {
    document.querySelector('#confirm-my-pace').textContent = '확인 안 함';
  } else {
    document.querySelector('#confirm-my-pace').textContent = myPace;
  }
}

function handleSubmit(event) {
  event.preventDefault();

  if (currentStep === 1) {
    handleNameNext();
    return;
  }
  if (currentStep === 2) {
    if (document.activeElement === distanceInput || document.activeElement === timeInput) {
      calculatePace();
    } else {
      handleChoiceNext();
    }
    return;
  }
  if (currentStep !== 3) {
    return;
  }

  if (!saveApplication()) {
    showMessage(
      submitMessage,
      '신청을 저장하지 못했어요. 작성한 내용은 그대로 있으니 신청하기를 다시 눌러주세요.',
      'error',
    );
    return;
  }

  clearDraft();
  renderApplications();
  doneMessage.textContent =
    nameInput.value.trim() +
    '님, ' +
    getDayText() +
    ' ' +
    getPace() +
    ' 러닝 신청이 완료됐어요!';
  goToStep(4);
}

// Step 5: restart
function handleRestart() {
  form.reset();
  clearMessage(nameMessage);
  clearMessage(choiceMessage);
  doneMessage.textContent = '';
  setInvalid(nameInput, false);
  setInvalid(daySelect, false);
  closePaceCheck();
  hideRecommend();
  clearMessage(paceResult);
  myPace = '';
  goToStep(0);
  saveDraft();
}

// Saved applications (browser localStorage)
function loadApplications() {
  const saved = localStorage.getItem(APPLICATION_STORAGE_KEY);
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

function saveApplication() {
  try {
    const applications = loadApplications();
    applications.unshift({
      name: nameInput.value.trim(),
      day: daySelect.value,
      pace: getPace(),
      myPace: myPace,
    });
    localStorage.setItem(APPLICATION_STORAGE_KEY, JSON.stringify(applications));
    return true;
  } catch (error) {
    return false;
  }
}

function getDayLabel(value) {
  for (let i = 0; i < daySelect.options.length; i++) {
    if (daySelect.options[i].value === value) {
      return daySelect.options[i].textContent;
    }
  }
  return value;
}

function renderApplications() {
  let applications = [];
  try {
    applications = loadApplications();
  } catch (error) {
    applications = [];
  }
  if (!Array.isArray(applications)) {
    applications = [];
  }

  myApplyList.textContent = '';
  for (let i = 0; i < applications.length; i++) {
    const item = document.createElement('li');
    const day = document.createElement('strong');
    day.textContent = getDayLabel(applications[i].day);
    item.appendChild(day);
    item.appendChild(
      document.createTextNode(' · ' + applications[i].pace + ' · ' + applications[i].name + '님'),
    );
    myApplyList.appendChild(item);
  }
  myApply.hidden = applications.length === 0;
}

// Join draft (kept in this tab with sessionStorage)
function getMessage(target) {
  return {
    text: target.lastChild ? target.lastChild.textContent : '',
    type: target.className.replace('message', '').trim(),
  };
}

function restoreMessage(target, message) {
  if (message && message.text) {
    showMessage(target, message.text, message.type);
  }
}

function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (error) {
    return;
  }
}

function saveDraft() {
  const draft = {
    step: currentStep,
    name: nameInput.value,
    day: daySelect.value,
    pace: getPace(),
    distance: distanceInput.value,
    time: timeInput.value,
    myPace: myPace,
    paceOpen: paceCheck.classList.contains('open'),
    hasRecommend: recommendedGroup !== '',
    nameInvalid: nameInput.classList.contains('input-error'),
    dayInvalid: daySelect.classList.contains('input-error'),
    nameMessage: getMessage(nameMessage),
    choiceMessage: getMessage(choiceMessage),
    paceMessage: getMessage(paceResult),
  };
  const isEmpty =
    draft.step === 0 &&
    draft.name === '' &&
    draft.day === '' &&
    draft.pace === '' &&
    draft.distance === '' &&
    draft.time === '';

  joinTools.hidden = isEmpty || currentStep === 4;
  if (joinTools.hidden) {
    clearDraft();
    return;
  }

  try {
    sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch (error) {
    return;
  }
}

function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY));
  } catch (error) {
    clearDraft();
    return null;
  }
}

function getRestoredStep(step) {
  let lastStep = 3;
  if (nameInput.value.trim().length < 2) {
    lastStep = 1;
  } else if (daySelect.value === '' || getPace() === '') {
    lastStep = 2;
  }

  if (![0, 1, 2, 3].includes(step)) {
    return 0;
  }
  return Math.min(step, lastStep);
}

function restoreDraft() {
  const draft = loadDraft();
  if (draft === null || typeof draft !== 'object') {
    return;
  }

  nameInput.value = draft.name || '';
  daySelect.value = draft.day || '';
  distanceInput.value = draft.distance || '';
  timeInput.value = draft.time || '';
  myPace = draft.myPace || '';
  for (let i = 0; i < paceRadios.length; i++) {
    paceRadios[i].checked = paceRadios[i].value === draft.pace;
  }

  setInvalid(nameInput, draft.nameInvalid === true);
  setInvalid(daySelect, draft.dayInvalid === true);
  restoreMessage(nameMessage, draft.nameMessage);
  restoreMessage(choiceMessage, draft.choiceMessage);
  restoreMessage(paceResult, draft.paceMessage);
  if (draft.hasRecommend) {
    calculatePace();
  }
  if (draft.paceOpen) {
    paceCheck.classList.add('open');
    paceOpenButton.classList.add('hidden');
  }

  const step = getRestoredStep(draft.step);
  if (step === 3) {
    fillConfirm();
  }
  showStep(step);
  saveDraft();
  draftNotice.textContent =
    "작성하던 신청을 불러왔어요. '" + stepItems[step].textContent + "' 단계부터 이어서 할 수 있어요.";
}

function confirmReset() {
  handleRestart();
  draftNotice.textContent = '작성하던 내용을 모두 지웠어요. 처음부터 다시 신청할 수 있어요.';
  closeModal(resetModal);
}

document.querySelector('#start-btn').addEventListener('click', function () {
  goToStep(1);
});
document.querySelector('#name-prev-btn').addEventListener('click', function () {
  goToStep(0);
});
document.querySelector('#name-next-btn').addEventListener('click', handleNameNext);
document.querySelector('#choice-prev-btn').addEventListener('click', function () {
  goToStep(1);
});
document.querySelector('#choice-next-btn').addEventListener('click', handleChoiceNext);
document.querySelector('#confirm-prev-btn').addEventListener('click', function () {
  goToStep(2);
});
document.querySelector('#restart-btn').addEventListener('click', handleRestart);

nameInput.addEventListener('input', handleNameInput);
daySelect.addEventListener('change', handleDayChange);
for (let i = 0; i < paceRadios.length; i++) {
  paceRadios[i].addEventListener('change', handlePaceChange);
}
form.addEventListener('submit', handleSubmit);

paceOpenButton.addEventListener('click', openPaceCheck);
document.querySelector('#pace-calc-btn').addEventListener('click', calculatePace);
document.querySelector('#pace-cancel-btn').addEventListener('click', cancelPaceCheck);
paceApplyButton.addEventListener('click', applyPace);
distanceInput.addEventListener('input', handlePaceInput);
timeInput.addEventListener('input', handlePaceInput);

joinResetButton.addEventListener('click', function () {
  openModal(resetModal, joinResetButton, steps[0].querySelector('h3'));
});
document.querySelector('#reset-confirm-btn').addEventListener('click', confirmReset);

form.addEventListener('input', saveDraft);
form.addEventListener('change', saveDraft);
form.addEventListener('click', saveDraft);
form.addEventListener('submit', saveDraft);

renderApplications();
restoreDraft();

// Record form (week 9)
const recordForm = document.querySelector('#record-form');
const recordSubmitButton = document.querySelector('#record-submit-btn');
const recordResetButton = document.querySelector('#record-reset-btn');
const recordSummary = document.querySelector('#record-summary');
const recordResult = document.querySelector('#record-result');
const recordList = document.querySelector('#record-list');
const recordEmpty = document.querySelector('#record-empty');
const recordEmptyText = document.querySelector('#record-empty-text');
const recordCount = document.querySelector('#record-count');
const filterButtons = document.querySelectorAll('.filter-btn');
const filterResetButton = document.querySelector('#filter-reset-btn');

const recordNickname = document.querySelector('#record-nickname');
const recordRun = document.querySelector('#record-run');
const recordDate = document.querySelector('#record-date');
const recordDistance = document.querySelector('#record-distance');
const recordTime = document.querySelector('#record-time');
const finishRadios = document.querySelectorAll('input[name="finish"]');
const recordStopArea = document.querySelector('#record-stop-area');
const recordStopReason = document.querySelector('#record-stop-reason');
const recordReview = document.querySelector('#record-review');
const cheerCheck = document.querySelector('#record-cheer-check');
const recordCheerArea = document.querySelector('#record-cheer-area');
const recordCheerName = document.querySelector('#record-cheer-name');
const recordCheerMessage = document.querySelector('#record-cheer-message');

const recordPace = document.querySelector('#record-pace');
const nicknameCount = document.querySelector('#record-nickname-count');
const reviewCount = document.querySelector('#record-review-count');
const cheerMessageCount = document.querySelector('#record-cheer-message-count');

const RECORD_STORAGE_KEY = 'dongnerunRecords';
const PACE_DEFAULT_TEXT = '거리와 시간을 입력하면 페이스를 계산해 보여드려요.';

let touchedFields = {};
let isRecordSubmitting = false;
let hasTriedSubmit = false;
let currentFilter = '전체';

function getToday() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return today.getFullYear() + '-' + month + '-' + day;
}

function getFinish() {
  for (let i = 0; i < finishRadios.length; i++) {
    if (finishRadios[i].checked) {
      return finishRadios[i].value;
    }
  }
  return '';
}

// Each check returns an error message, or '' when the value is valid
function checkNickname() {
  const length = recordNickname.value.trim().length;
  if (length === 0) {
    return '닉네임을 입력해주세요.';
  }
  if (length < 2) {
    return '닉네임은 2자 이상이어야 해요. 지금 ' + length + '자예요.';
  }
  return '';
}

function checkRun() {
  if (recordRun.value === '') {
    return '참가한 러닝을 목록에서 골라주세요.';
  }
  return '';
}

function checkDate() {
  if (recordDate.value === '') {
    return '달린 날짜를 골라주세요.';
  }
  if (recordDate.value > getToday()) {
    return '미래 날짜는 고를 수 없어요. 오늘이나 지난 날짜로 바꿔주세요.';
  }
  return '';
}

function checkDistance() {
  if (recordDistance.value === '') {
    return '달린 거리를 숫자로 입력해주세요.';
  }
  const distance = Number(recordDistance.value);
  if (distance < 0.1 || distance > 42.195) {
    return '거리는 0.1km ~ 42.195km 사이로 입력해주세요.';
  }
  return '';
}

function checkTime() {
  if (recordTime.value === '') {
    return '걸린 시간을 분 단위 숫자로 입력해주세요.';
  }
  const time = Number(recordTime.value);
  if (time < 1 || time > 600) {
    return '시간은 1분 ~ 600분 사이로 입력해주세요.';
  }
  if (checkDistance() === '' && time / Number(recordDistance.value) < 3) {
    return '1km당 3분보다 빠른 기록은 올릴 수 없어요. 거리와 시간을 다시 확인해주세요.';
  }
  return '';
}

function checkFinish() {
  if (getFinish() === '') {
    return '완주 여부를 골라주세요.';
  }
  return '';
}

function checkStopReason() {
  if (recordStopReason.value === '') {
    return '멈춘 이유를 목록에서 골라주세요.';
  }
  return '';
}

function checkReview() {
  const length = recordReview.value.trim().length;
  if (length === 0) {
    return '한 줄 후기를 입력해주세요.';
  }
  if (length < 10) {
    return '후기는 10자 이상 적어주세요. ' + (10 - length) + '자 더 필요해요.';
  }
  return '';
}

function checkCheerName() {
  const length = recordCheerName.value.trim().length;
  if (length === 0) {
    return '응원할 크루원의 닉네임을 입력해주세요.';
  }
  if (length < 2) {
    return '크루원 닉네임은 2자 이상이어야 해요.';
  }
  return '';
}

function checkCheerMessage() {
  const length = recordCheerMessage.value.trim().length;
  if (length === 0) {
    return '응원 메시지를 입력해주세요.';
  }
  if (length < 5) {
    return '응원 메시지는 5자 이상 적어주세요. ' + (5 - length) + '자 더 필요해요.';
  }
  return '';
}

const recordFields = [
  {
    key: 'nickname',
    label: '닉네임',
    input: recordNickname,
    check: checkNickname,
    okText: '사용할 수 있는 닉네임이에요.',
  },
  {
    key: 'run',
    label: '참가한 러닝',
    input: recordRun,
    check: checkRun,
    okText: '참가한 러닝을 골랐어요.',
  },
  {
    key: 'date',
    label: '달린 날짜',
    input: recordDate,
    check: checkDate,
    okText: '날짜를 골랐어요.',
  },
  {
    key: 'distance',
    label: '달린 거리',
    input: recordDistance,
    check: checkDistance,
    okText: '거리를 입력했어요.',
  },
  {
    key: 'time',
    label: '걸린 시간',
    input: recordTime,
    check: checkTime,
    okText: '시간을 입력했어요.',
  },
  {
    key: 'finish',
    label: '완주 여부',
    input: finishRadios[0],
    group: finishRadios,
    check: checkFinish,
    okText: '완주 여부를 골랐어요.',
  },
  {
    key: 'stop-reason',
    label: '멈춘 이유',
    input: recordStopReason,
    area: recordStopArea,
    check: checkStopReason,
    okText: '멈춘 이유를 골랐어요.',
  },
  {
    key: 'review',
    label: '한 줄 후기',
    input: recordReview,
    check: checkReview,
    okText: '후기를 충분히 적었어요.',
  },
  {
    key: 'cheer-name',
    label: '응원할 크루원',
    input: recordCheerName,
    area: recordCheerArea,
    check: checkCheerName,
    okText: '크루원 닉네임을 입력했어요.',
  },
  {
    key: 'cheer-message',
    label: '응원 메시지',
    input: recordCheerMessage,
    area: recordCheerArea,
    check: checkCheerMessage,
    okText: '응원 메시지를 적었어요.',
  },
];

for (let i = 0; i < recordFields.length; i++) {
  recordFields[i].status = document.querySelector(
    '#record-' + recordFields[i].key + '-status',
  );
}

function isFieldActive(field) {
  return !field.input.disabled;
}

function getFieldInputs(field) {
  if (field.group) {
    return field.group;
  }
  return [field.input];
}

function showFieldResult(field) {
  const error = field.check();
  const inputs = getFieldInputs(field);

  if (error === '') {
    field.status.textContent = '확인 완료: ' + field.okText;
    field.status.className = 'field-status success';
  } else {
    field.status.textContent = '수정 필요: ' + error;
    field.status.className = 'field-status error';
  }

  for (let i = 0; i < inputs.length; i++) {
    inputs[i].setAttribute('aria-invalid', error === '' ? 'false' : 'true');
    if (!field.group) {
      inputs[i].classList.toggle('input-error', error !== '');
      inputs[i].classList.toggle('input-ok', error === '');
    }
  }

  return error === '';
}

function clearFieldResult(field) {
  const inputs = getFieldInputs(field);

  field.status.textContent = '';
  field.status.className = 'field-status';
  for (let i = 0; i < inputs.length; i++) {
    inputs[i].removeAttribute('aria-invalid');
    inputs[i].classList.remove('input-error', 'input-ok');
  }
}

function getInvalidFields() {
  const invalidFields = [];
  for (let i = 0; i < recordFields.length; i++) {
    const field = recordFields[i];
    if (isFieldActive(field) && field.check() !== '') {
      invalidFields.push(field);
    }
  }
  return invalidFields;
}

// Live feedback while typing
function updateCounter(input, counter, min, max) {
  const length = input.value.trim().length;

  if (length < min) {
    counter.textContent =
      length + ' / ' + max + '자 · ' + (min - length) + '자 더 입력해야 해요';
    counter.className = 'counter';
  } else {
    counter.textContent = length + ' / ' + max + '자 · 조건 충족';
    counter.className = 'counter ok';
  }
}

function updatePacePreview() {
  if (checkDistance() === '' && checkTime() === '') {
    const pace = Number(recordTime.value) / Number(recordDistance.value);
    recordPace.textContent = '예상 페이스: ' + formatPace(pace);
    recordPace.className = 'counter ok';
  } else {
    recordPace.textContent = PACE_DEFAULT_TEXT;
    recordPace.className = 'counter';
  }
}

function updateLiveInfo() {
  updateCounter(recordNickname, nicknameCount, 2, 10);
  updateCounter(recordReview, reviewCount, 10, 150);
  updateCounter(recordCheerMessage, cheerMessageCount, 5, 50);
  updatePacePreview();
}

// Summary of fields that still need fixing (shown after a submit attempt)
function renderSummary() {
  const invalidFields = getInvalidFields();

  // Redraw only when the content changes, so clicks on summary items are not lost
  let summaryKey = '';
  for (let i = 0; i < invalidFields.length; i++) {
    summaryKey += invalidFields[i].key + ':' + invalidFields[i].check() + '|';
  }
  if (recordSummary.classList.contains('show') && recordSummary.dataset.key === summaryKey) {
    return;
  }
  recordSummary.dataset.key = summaryKey;
  recordSummary.textContent = '';

  const title = document.createElement('p');
  recordSummary.appendChild(title);

  if (invalidFields.length === 0) {
    title.textContent = '모든 항목을 고쳤어요. 기록 공유하기를 다시 눌러주세요.';
    recordSummary.className = 'record-summary show fixed';
    return;
  }

  title.textContent =
    '수정이 필요한 항목이 ' + invalidFields.length + '개 있어요. 항목을 누르면 해당 칸으로 이동해요.';
  recordSummary.className = 'record-summary show';

  const list = document.createElement('ul');
  for (let i = 0; i < invalidFields.length; i++) {
    const field = invalidFields[i];
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = field.label + ': ' + field.check();
    button.addEventListener('click', function () {
      field.input.focus();
    });
    item.appendChild(button);
    list.appendChild(item);
  }
  recordSummary.appendChild(list);
}

function hideSummary() {
  hasTriedSubmit = false;
  recordSummary.dataset.key = '';
  recordSummary.textContent = '';
  recordSummary.className = 'record-summary';
}

function refreshRecordFeedback() {
  updateLiveInfo();

  for (let i = 0; i < recordFields.length; i++) {
    const field = recordFields[i];
    if (isFieldActive(field) && touchedFields[field.key]) {
      showFieldResult(field);
    }
  }

  if (hasTriedSubmit) {
    renderSummary();
  }
}

function showRecordResult(text, type) {
  recordResult.textContent = text;
  recordResult.className = 'record-result ' + type;
}

function clearRecordResult() {
  recordResult.textContent = '';
  recordResult.className = 'record-result';
}

// Conditional areas: hidden controls are disabled, shown controls are enabled
function setExtraArea(area, open) {
  area.hidden = !open;

  const controls = area.querySelectorAll('input, select, textarea');
  for (let i = 0; i < controls.length; i++) {
    controls[i].disabled = !open;
  }

  if (!open) {
    for (let i = 0; i < recordFields.length; i++) {
      if (recordFields[i].area === area) {
        touchedFields[recordFields[i].key] = false;
        clearFieldResult(recordFields[i]);
      }
    }
  }
}

function handleFinishChange() {
  setExtraArea(recordStopArea, getFinish() === '중간에 멈춤');
  touchedFields.finish = true;
  refreshRecordFeedback();
}

function handleCheerChange() {
  setExtraArea(recordCheerArea, cheerCheck.checked);
  cheerCheck.setAttribute('aria-expanded', String(cheerCheck.checked));
  refreshRecordFeedback();
}

// Saved records (browser localStorage)
function loadRecords() {
  const saved = localStorage.getItem(RECORD_STORAGE_KEY);
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

function makeRecord() {
  const distance = Number(recordDistance.value);
  const time = Number(recordTime.value);
  const record = {
    nickname: recordNickname.value.trim(),
    run: recordRun.value,
    date: recordDate.value,
    distance: distance,
    time: time,
    pace: formatPace(time / distance),
    finish: getFinish(),
    stopReason: '',
    review: recordReview.value.trim(),
    cheerName: '',
    cheerMessage: '',
  };

  if (!recordStopReason.disabled) {
    record.stopReason = recordStopReason.value;
  }
  if (!recordCheerName.disabled) {
    record.cheerName = recordCheerName.value.trim();
    record.cheerMessage = recordCheerMessage.value.trim();
  }

  return record;
}

function isDuplicateRecord(records, record) {
  for (let i = 0; i < records.length; i++) {
    if (
      records[i].nickname === record.nickname &&
      records[i].date === record.date &&
      records[i].run === record.run
    ) {
      return true;
    }
  }
  return false;
}

function addTextElement(parent, tagName, text, className) {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) {
    element.className = className;
  }
  parent.appendChild(element);
}

function renderRecords() {
  let records = [];
  try {
    records = loadRecords();
  } catch (error) {
    records = [];
  }

  const shownRecords = [];
  const shownIndexes = [];
  for (let i = 0; i < records.length; i++) {
    if (currentFilter === '전체' || records[i].run === currentFilter) {
      shownRecords.push(records[i]);
      shownIndexes.push(i);
    }
  }

  if (currentFilter === '전체' || records.length === 0) {
    recordCount.textContent = '전체 기록 ' + records.length + '개';
  } else {
    recordCount.textContent =
      currentFilter + ' 기록 ' + shownRecords.length + '개 (전체 ' + records.length + '개)';
  }

  recordEmpty.hidden = shownRecords.length > 0;
  if (records.length === 0) {
    recordEmptyText.textContent = '아직 공유된 기록이 없어요. 위에서 첫 기록을 남겨주세요!';
    filterResetButton.hidden = true;
  } else {
    recordEmptyText.textContent =
      currentFilter + ' 기록은 아직 없어요. 다른 러닝을 고르거나 전체 기록을 확인해주세요.';
    filterResetButton.hidden = false;
  }

  recordList.textContent = '';
  for (let i = 0; i < shownRecords.length; i++) {
    const record = shownRecords[i];
    const item = document.createElement('li');
    item.className = 'record-item';

    let finishText = '완주';
    if (record.finish === '중간에 멈춤') {
      finishText = '중간에 멈춤 (' + record.stopReason + ')';
    }

    addTextElement(item, 'h4', record.nickname + ' · ' + record.run);
    addTextElement(
      item,
      'p',
      record.date + ' · ' + record.distance + 'km · ' + record.time + '분 · ' +
        record.pace + ' · ' + finishText,
      'record-meta',
    );
    addTextElement(item, 'p', record.review);
    if (record.cheerName !== '') {
      addTextElement(item, 'p', '응원 → ' + record.cheerName + ': ' + record.cheerMessage);
    }

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'btn-sub btn-small record-delete';
    deleteButton.textContent = '삭제';
    deleteButton.setAttribute('aria-label', record.nickname + '님 ' + record.date + ' 기록 삭제');
    deleteButton.dataset.index = shownIndexes[i];
    deleteButton.addEventListener('click', handleDeleteClick);
    item.appendChild(deleteButton);

    recordList.appendChild(item);
  }
}

// Record delete (uses the modal)
const deleteModal = document.querySelector('#delete-modal');
const deleteModalDesc = document.querySelector('#delete-modal-desc');
const boardTitle = document.querySelector('#board-title');
const boardMessage = document.querySelector('#board-message');
let deleteIndex = -1;

function handleDeleteClick(event) {
  const button = event.currentTarget;
  let records = [];
  try {
    records = loadRecords();
  } catch (error) {
    records = [];
  }

  const record = records[Number(button.dataset.index)];
  if (!record) {
    return;
  }

  deleteIndex = Number(button.dataset.index);
  deleteModalDesc.textContent =
    record.nickname + '님의 ' + record.date + ' ' + record.run +
    ' 기록을 삭제해요. 삭제한 기록은 되돌릴 수 없어요.';
  boardMessage.textContent = '';
  openModal(deleteModal, button, boardTitle);
}

function confirmDelete() {
  try {
    const records = loadRecords();
    const removed = records.splice(deleteIndex, 1)[0];
    localStorage.setItem(RECORD_STORAGE_KEY, JSON.stringify(records));
    boardMessage.textContent = removed.nickname + '님의 ' + removed.date + ' 기록을 삭제했어요.';
    boardMessage.className = 'board-message';
  } catch (error) {
    boardMessage.textContent = '기록을 삭제하지 못했어요. 잠시 후 다시 시도해주세요.';
    boardMessage.className = 'board-message error';
  }

  deleteIndex = -1;
  renderRecords();
  closeModal(deleteModal);
}

document.querySelector('#delete-confirm-btn').addEventListener('click', confirmDelete);

function setRecordFilter(run) {
  currentFilter = run;
  boardMessage.textContent = '';
  for (let i = 0; i < filterButtons.length; i++) {
    const pressed = filterButtons[i].dataset.run === run;
    filterButtons[i].setAttribute('aria-pressed', String(pressed));
  }
  renderRecords();
}

// Submit
function setRecordSubmitting(submitting, buttonText) {
  isRecordSubmitting = submitting;
  recordSubmitButton.disabled = submitting;
  recordResetButton.disabled = submitting;
  recordSubmitButton.textContent = buttonText;
}

function failRecordSubmit(text) {
  setRecordSubmitting(false, '다시 공유하기');
  showRecordResult('공유 실패: ' + text, 'error');
}

function finishRecordSubmit(record) {
  try {
    const records = loadRecords();

    if (isDuplicateRecord(records, record)) {
      failRecordSubmit(
        record.date + ' ' + record.run + '에 ' + record.nickname +
          '님 기록이 이미 있어요. 달린 날짜나 참가한 러닝을 확인한 뒤 다시 공유하기를 눌러주세요.',
      );
      return;
    }

    records.unshift(record);
    localStorage.setItem(RECORD_STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    failRecordSubmit(
      '브라우저에 기록을 저장하지 못했어요. 입력한 내용은 그대로 있으니 다시 공유하기를 눌러주세요.',
    );
    return;
  }

  resetRecordForm();
  setRecordFilter('전체');
  showRecordResult(
    '공유 완료: ' + record.nickname + '님의 기록이 아래 크루 기록 게시판에 올라갔어요.',
    'success',
  );
}

function handleRecordSubmit(event) {
  event.preventDefault();

  if (isRecordSubmitting) {
    return;
  }

  clearRecordResult();

  for (let i = 0; i < recordFields.length; i++) {
    if (isFieldActive(recordFields[i])) {
      touchedFields[recordFields[i].key] = true;
    }
  }
  hasTriedSubmit = true;
  refreshRecordFeedback();

  const invalidFields = getInvalidFields();
  if (invalidFields.length > 0) {
    invalidFields[0].input.focus();
    return;
  }

  hideSummary();
  setRecordSubmitting(true, '공유하는 중...');
  showRecordResult('기록을 공유하고 있어요. 잠시만 기다려주세요.', 'info');

  const record = makeRecord();
  setTimeout(function () {
    finishRecordSubmit(record);
  }, 1200);
}

// Reset
function resetRecordForm() {
  recordForm.reset();
  touchedFields = {};
  hideSummary();
  clearRecordResult();

  for (let i = 0; i < recordFields.length; i++) {
    clearFieldResult(recordFields[i]);
  }

  setExtraArea(recordStopArea, false);
  setExtraArea(recordCheerArea, false);
  cheerCheck.setAttribute('aria-expanded', 'false');
  setRecordSubmitting(false, '기록 공유하기');
  recordDate.max = getToday();
  updateLiveInfo();
}

function handleRecordReset() {
  resetRecordForm();
  showRecordResult('작성 중이던 내용을 모두 지웠어요. 처음부터 다시 작성해주세요.', 'info');
}

// Events
for (let i = 0; i < recordFields.length; i++) {
  const field = recordFields[i];
  if (field.group) {
    continue;
  }

  field.input.addEventListener('input', refreshRecordFeedback);
  field.input.addEventListener('change', refreshRecordFeedback);
  field.input.addEventListener('blur', function () {
    touchedFields[field.key] = true;
    refreshRecordFeedback();
  });
}

for (let i = 0; i < finishRadios.length; i++) {
  finishRadios[i].addEventListener('change', handleFinishChange);
}
cheerCheck.addEventListener('change', handleCheerChange);
for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener('click', function () {
    setRecordFilter(filterButtons[i].dataset.run);
  });
}
filterResetButton.addEventListener('click', function () {
  setRecordFilter('전체');
});
recordForm.addEventListener('submit', handleRecordSubmit);
recordResetButton.addEventListener('click', handleRecordReset);

cheerCheck.setAttribute('aria-expanded', 'false');
recordDate.max = getToday();
updateLiveInfo();
renderRecords();
