document.addEventListener("DOMContentLoaded", function () {
  // Элементы DOM
  const roundEl = document.getElementById("round");
  const shuffleBtn = document.getElementById("shuffle-btn");
  const startGameBtn = document.getElementById("start-game-btn");
  const nextRoundBtn = document.getElementById("next-round-btn");
  const hostViewBtn = document.getElementById("host-view-btn");
  const secretCardBtn = document.getElementById("play-secret-btn");
  const playClueBtn = document.getElementById("play-clue-btn");
  const gameCardsContainer = document.getElementById("game-cards");
  const clueCardsContainer = document.getElementById("clue-cards");
  const tableCardsContainer = document.getElementById("table-cards");
  const messageEl = document.getElementById("message");

  // Состояние игры
  let deck = [];
  let gameCards = [];
  let secretCard = null;
  let hostHand = [];
  let tableCards = [];
  let currentRound = 1;
  let eliminatedCards = [];
  let isHostViewVisible = false;

  // Количество карт в колоде (измените на нужное значение)
  // const TOTAL_CARDS = 32; // heroes 
  const TOTAL_CARDS = 39; // hp
  // const TOTAL_CARDS = 23; // skills
  // const TOTAL_CARDS = 83; // ds 
  const HERO_CARDS = 'hero-cards'
  const HP_CARDS = 'hp-cards'
  const DS_CARDS = 'ds-cards'
  const SKILLS_CARDS = 'skills-cards'
  
  // const currentPack = HERO_CARDS
  const currentPack = HP_CARDS
  // const currentPack = SKILLS_CARDS
  // const currentPack = DS_CARDS

  // Функция для получения пути к изображению карты
  function getCardImage(cardNumber) {
    return `${currentPack}/card-${cardNumber}.png`;
  }
  // Инициализация колоды
  function initializeDeck() {
    deck = [...Array(TOTAL_CARDS).keys()].map(i => i + 1); // Создаем массив [1, 2, 3, ..., TOTAL_CARDS]
}

  // Перемешать колоду
  function shuffleDeck() {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    showMessage("Колода перемешана!");
  }

  function showSecret() {
    document.querySelector('.secret').classList.toggle('show')
  }

  // Начать игру
  function startGame() {
    if (deck.length < 17) {
      showMessage("В колоде недостаточно карт! Нужно минимум 17 карт.");
      return;
    }

    // Сброс состояния игры
    gameCards = [];
    secretCard = null;
    hostHand = [];
    tableCards = [];
    currentRound = 1;
    eliminatedCards = [];

    // Очистка контейнеров
    gameCardsContainer.innerHTML = "";
    clueCardsContainer.innerHTML = "";
    tableCardsContainer.innerHTML = "";

    // Выбрать 12 карт для игры
    for (let i = 0; i < 12; i++) {
      gameCards.push(deck.pop());
    }

    // Выбрать секретную карту
    secretCard = gameCards[Math.floor(Math.random() * gameCards.length)];
    // Раздать карты ведущему
    for (let i = 0; i < 5; i++) {
      hostHand.push(deck.pop());
    }

    // Отобразить игровые карты
    renderGameCards();

    // Отобразить карты ведущего (скрытые)
    renderClueCards();

    // Обновить информацию о раунде
    roundEl.textContent = currentRound;
    document.querySelector(".round-info").textContent = getRoundInfo();

    // Активировать кнопки
    nextRoundBtn.disabled = false;
    playClueBtn.disabled = false;
    secretCardBtn.disabled = false;

    showMessage("Игра началась! Ведущий, запомните секретную карту.");
  }

  // Отобразить игровые карты
  function renderGameCards() {
    gameCardsContainer.innerHTML = "";

    gameCards.forEach((cardIndex, index) => {
      const card = document.createElement("div");
      card.className = "card";
      if (eliminatedCards.includes(index)) {
        card.classList.add("eliminated");
      }
      card.dataset.index = index;
      card.style.backgroundImage = `url(${getCardImage(cardIndex)})`;
      if (cardIndex === secretCard) {
      card.classList.add('secret')

      }
      card.addEventListener("click", () => {
        if (eliminatedCards.includes(index)) return;

        const roundEliminationCount = getEliminationCount();
        const selectedCards = document.querySelectorAll(
          ".card.selected:not(.eliminated)",
        );

        if (
          selectedCards.length < roundEliminationCount ||
          selectedCards.length === 0
        ) {
          card.classList.toggle("selected");
        } else if (card.classList.contains("selected")) {
          card.classList.remove("selected");
        }
      });

      gameCardsContainer.appendChild(card);
    });
  }

  // Отобразить карты ведущего
  function renderClueCards() {
    clueCardsContainer.innerHTML = "";
    const arr = []
    hostHand.forEach((cardIndex, index) => {
      arr.push(cardIndex)
      const card = document.createElement("div");
      card.className = "clue-card";
      card.dataset.index = index;


      if (isHostViewVisible) {
        card.style.backgroundImage = `url(${getCardImage(cardIndex)})`;
      } else {
        card.style.backgroundColor = "#9C27B0";
      }

      card.addEventListener("click", () => {
        // if (!isHostViewVisible) return;

        const selectedCard = document.querySelector(".clue-card.selected");
        if (selectedCard) {
          selectedCard.classList.remove("selected");
        }
        card.classList.add("selected");
        playClueBtn.disabled = false;
      });
      console.log(arr)
      clueCardsContainer.appendChild(card);
    });
  }

  // Получить количество карт для исключения в текущем раунде
  function getEliminationCount() {
    switch (currentRound) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 3:
        return 3;
      case 4:
        return 4;
      case 5:
        return 1; // Из 2 оставшихся
      default:
        return 0;
    }
  }

  // Получить информацию о раунде
  function getRoundInfo() {
    const eliminationCount = getEliminationCount();
    return `Раунд ${currentRound}: ${eliminationCount === 1 ? "выберите 1 карту для исключения" : `выберите ${eliminationCount} карты для исключения`}`;
  }

  // Показать/скрыть карты ведущего
  function toggleHostView() {
    isHostViewVisible = !isHostViewVisible;
    hostViewBtn.textContent = isHostViewVisible
      ? "Скрыть карты ведущего"
      : "Показать карты ведущего";
    renderClueCards();
  }

  // Выложить подсказку на стол
  function playClue() {
    if (tableCards.length >= 5) {
      showMessage("Максимум 5 подсказки на столе!");
      return;
    }

    const selectedClue = document.querySelector(".clue-card.selected");
    if (!selectedClue) {
      showMessage("Выберите карту для подсказки!");
      return;
    }

    const clueIndex = parseInt(selectedClue.dataset.index);
    const cardIndex = hostHand[clueIndex];

    // Добавить карту на стол
    tableCards.push(cardIndex);

    // Удалить карту из руки ведущего и взять новую
    hostHand.splice(clueIndex, 1);
    if (deck.length > 0) {
      hostHand.push(deck.pop());
    }

    // Очистить выбор
    selectedClue.classList.remove("selected");

    // Обновить отображение
    renderClueCards();
    renderTableCards();

    // Деактивировать кнопку
    playClueBtn.disabled = true;

    showMessage("Подсказка выложена на стол!");
  }

  // Отобразить карты на столе
  function renderTableCards() {
    tableCardsContainer.innerHTML = "";

    tableCards.forEach((cardIndex) => {
      const card = document.createElement("div");
      card.className = "table-card";
      card.style.backgroundImage = `url(${getCardImage(cardIndex)})`;
      tableCardsContainer.appendChild(card);
    });
  }

  // Переход к следующему раунду
  function nextRound() {
    const selectedCards = document.querySelectorAll(
      ".card.selected:not(.eliminated)",
    );
    const eliminationCount = getEliminationCount();

    if (selectedCards.length !== eliminationCount) {
      showMessage(
        `Нужно выбрать именно ${eliminationCount} карт для исключения!`,
      );
      return;
    }

    // Пометить выбранные карты как исключенные
    selectedCards.forEach((card) => {
      const index = parseInt(card.dataset.index);
      eliminatedCards.push(index);
      card.classList.remove("selected");
      card.classList.add("eliminated");
    });

    // Проверить условия победы/поражения
    if (eliminatedCards.includes(gameCards.indexOf(secretCard))) {
      showMessage("Игроки проиграли! Была исключена секретная карта.");
      endGame();
      return;
    }

    if (currentRound === 5) {
      // Последний раунд - осталось 2 карты, нужно выбрать правильную
      const remainingCards = gameCards.filter(
        (_, index) => !eliminatedCards.includes(index),
      );
      if (remainingCards.length === 1 && remainingCards[0] === secretCard) {
        showMessage("Поздравляем! Игроки победили!");
      } else {
        showMessage("Игроки проиграли! Не угадали секретную карту.");
      }
      endGame();
      return;
    }

    // Переход к следующему раунду
    currentRound++;
    roundEl.textContent = currentRound;
    document.querySelector(".round-info").textContent = getRoundInfo();

    showMessage(`Раунд ${currentRound} начался!`);
  }

  // Завершение игры
  function endGame() {
    nextRoundBtn.disabled = true;
    playClueBtn.disabled = true;

    // Показать секретную карту
    const secretIndex = gameCards.indexOf(secretCard);
    const secretCardEl = document.querySelector(
      `.card[data-index="${secretIndex}"]`,
    );
    secretCardEl.style.boxShadow = "0 0 15px #ff0000";

    showMessage("Игра завершена! " + messageEl.textContent);
  }

  // Показать сообщение
  function showMessage(text) {
    messageEl.textContent = text;
    messageEl.style.display = "block";

    // Автоматически скрыть сообщение через 3 секунды
    setTimeout(() => {
      messageEl.style.display = "none";
    }, 3000);
  }

  // Назначение обработчиков событий
  shuffleBtn.addEventListener("click", () => {
    initializeDeck();
    shuffleDeck();
  });

  startGameBtn.addEventListener("click", startGame);
  secretCardBtn.addEventListener("click", showSecret);
  nextRoundBtn.addEventListener("click", nextRound);
  hostViewBtn.addEventListener("click", toggleHostView);
  playClueBtn.addEventListener("click", playClue);

  // Инициализация игры
  initializeDeck();
});
