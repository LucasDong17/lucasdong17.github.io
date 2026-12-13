// One grade choice shared by quests and Flashcard Garden.
globalThis.SCHOOL_GRADE = (() => {
  const KEY = 'schools-helper-grade-v1';
  const valid = value => value === 'K' || (/^(?:[1-9]|1[0-2])$/.test(value));
  let grade = null;
  try { const stored = localStorage.getItem(KEY); if (valid(stored)) grade = stored; } catch {}

  const label = () => grade === 'K' ? 'Kindergarten' : `Grade ${grade}`;
  const band = () => !grade ? 'middle' : grade === 'K' || Number(grade) <= 3 ? 'early' : Number(grade) >= 8 ? 'advanced' : 'middle';

  function render() {
    document.querySelector('#changeGrade').textContent = grade ? `${label()} · Change` : 'Choose grade';
    document.querySelector('#gradeSelect').value = grade || '';
  }

  function set(value) {
    if (!valid(value)) return false;
    grade = value;
    try { localStorage.setItem(KEY, grade); } catch {}
    render();
    globalThis.dispatchEvent(new Event('schoolgradechange'));
    return true;
  }

  function init() {
    const dialog = document.querySelector('#gradeDialog');
    render();
    document.querySelector('#changeGrade').addEventListener('click', () => dialog.showModal());
    document.querySelector('#gradeForm').addEventListener('submit', event => {
      event.preventDefault();
      if (set(document.querySelector('#gradeSelect').value)) dialog.close();
    });
    dialog.addEventListener('cancel', event => { if (!grade) event.preventDefault(); });
    if (!grade) dialog.showModal();
  }

  return { init, set, get: () => grade, label, band };
})();
globalThis.SCHOOL_GRADE.init();
