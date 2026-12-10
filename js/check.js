/* =========================================================
   Проверка ответов по правилам ОГЭ (ФИПИ)
   ========================================================= */

const Check = {

  /* Нормализация набора цифр: убираем всё кроме цифр, сортируем */
  normalizeSet: function (str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[^0-9]/g, '').split('').sort().join('');
  },

  /* Нормализация слова: нижний регистр, ё -> е, убираем пробелы по краям */
  normalizeWord: function (str) {
    if (str === null || str === undefined) return '';
    return String(str).toLowerCase().replace(/ё/g, 'е').trim();
  },

  /* Основная функция проверки */
  check: function (task, userAnswer) {
    if (userAnswer === null || userAnswer === undefined || String(userAnswer).trim() === '') {
      return { correct: false, message: 'Сначала введите или выберите ответ.' };
    }

    const type = task.format;
    const isOrderMatters = Boolean(task.orderMatters);

    /* Задания на набор цифр (порядок не важен) */
    if (type === 'set') {
      const normUser = this.normalizeSet(userAnswer);
      const normAnswer = this.normalizeSet(task.answer);
      if (normUser === normAnswer && normUser.length > 0) {
        return { correct: true, message: 'Верно! Ответ совпадает с эталоном.' };
      }
      return { correct: false, message: 'Пока неверно. Проверьте выбранные цифры.' };
    }

    /* Задания на соответствие (порядок важен, задание 4) */
    if (type === 'match') {
      const normUser = String(userAnswer).replace(/[^0-9]/g, '');
      const normAnswer = String(task.answer).replace(/[^0-9]/g, '');
      if (normUser === normAnswer && normUser.length > 0) {
        return { correct: true, message: 'Верно! Последовательность точная.' };
      }
      return { correct: false, message: 'Пока неверно. Проверьте порядок цифр.' };
    }

    /* Задания на слово/фразу (регистр и ё/е не важны, задание 9 может иметь 2 варианта порядка слов) */
    if (type === 'word') {
      const normUser = this.normalizeWord(userAnswer);
      const answers = Array.isArray(task.answer) ? task.answer : [task.answer];

      for (const ans of answers) {
        if (this.normalizeWord(ans) === normUser) {
          return { correct: true, message: 'Верно! Написание точное.' };
        }
      }
      return { correct: false, message: 'Пока неверно. Проверьте буквы и порядок слов.' };
    }

    /* Мини-сцены (изложение, сочинение) — автопроверки нет */
    if (type === 'text') {
      return { correct: true, message: 'Текст принят. Самопроверка по критериям ниже.' };
    }

    return { correct: false, message: 'Неизвестный формат задания.' };
  }

};