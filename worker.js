<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Троянди</title>
  <script src="https://telegram.org/js/telegram-web-app.js"></script>
  <script src="https://sad.adsgram.ai/js/sad.min.js"></script>
  <style>
    * {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }

    body {
      margin: 0;
      min-height: 100dvh;
      background-color: #1e1f22;
      color: #f3f4f6;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding: 68px 16px 86px;
    }

    .currency-bar {
      position: fixed;
      top: 16px;
      right: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
      background: #2b2d31;
      border: 1px solid #3f4248;
      border-radius: 999px;
      padding: 6px 6px 6px 12px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
      z-index: 15;
    }

    .rose-count {
      font-size: 16px;
      font-weight: 600;
      min-width: 18px;
      text-align: center;
      color: #f3f4f6;
      font-variant-numeric: tabular-nums;
    }

    .plus-btn {
      width: 28px;
      height: 28px;
      border: none;
      border-radius: 50%;
      background: #4b4f57;
      color: #ffffff;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .plus-btn:active {
      background: #5c616b;
    }

    .page {
      display: none;
      width: 100%;
      max-width: 320px;
    }

    .page.active {
      display: block;
    }

    .card {
      width: 100%;
      background: #2b2d31;
      border: 1px solid #3f4248;
      border-radius: 16px;
      padding: 20px 18px;
      text-align: center;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
    }

    .card + .card {
      margin-top: 14px;
    }

    .case-icon {
      font-size: 50px;
      line-height: 1;
      margin-bottom: 10px;
      transition: transform 0.12s ease;
    }

    .case-icon.spinning,
    .case-bear-img.spinning {
      animation: shake 0.18s infinite alternate;
    }

    @keyframes shake {
      from { transform: rotate(-6deg) scale(1.04); }
      to { transform: rotate(6deg) scale(1.04); }
    }

    .case-bear-img {
      width: 54px;
      height: 54px;
      border-radius: 12px;
      object-fit: cover;
      border: 1px solid #3f4248;
      margin: 0 auto 10px;
      display: block;
    }

    .title {
      font-size: 17px;
      font-weight: 600;
      margin: 0 0 4px;
      color: #f9fafb;
    }

    .subtitle {
      font-size: 13px;
      color: #9ca3af;
      margin: 0 0 12px;
    }

    .result-text {
      min-height: 24px;
      font-size: 16px;
      font-weight: 700;
      color: #f3f4f6;
      margin-bottom: 10px;
    }

    .action-btn {
      width: 100%;
      border: none;
      border-radius: 10px;
      background: #4b4f57;
      color: #ffffff;
      font-size: 14px;
      font-weight: 600;
      padding: 11px 12px;
      cursor: pointer;
      font-variant-numeric: tabular-nums;
    }

    .action-btn:active {
      background: #5c616b;
    }

    .action-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .secondary-btn {
      width: 100%;
      border: 1px solid #3f4248;
      border-radius: 10px;
      background: #1e1f22;
      color: #f3f4f6;
      font-size: 14px;
      font-weight: 600;
      padding: 10px 12px;
      cursor: pointer;
    }

    .secondary-btn:active {
      background: #383b42;
    }

    /* Tasks */
    .task-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: #1e1f22;
      border: 1px solid #3f4248;
      border-radius: 10px;
      padding: 10px 12px;
      text-align: left;
      margin-bottom: 10px;
    }

    .task-name {
      font-size: 13px;
      font-weight: 600;
      color: #f3f4f6;
    }

    .task-desc {
      font-size: 11px;
      color: #9ca3af;
      margin-top: 2px;
    }

    .task-reward-slot {
      display: inline-block;
      font-size: 12px;
      font-weight: 600;
      color: #f3f4f6;
      background: #2b2d31;
      border: 1px solid #3f4248;
      border-radius: 6px;
      padding: 3px 7px;
      white-space: nowrap;
    }

    .adsgram-task-card {
      display: block;
      margin-top: 8px;
      --adsgram-task-font-size: 13px;
      --adsgram-task-icon-size: 38px;
      --adsgram-task-icon-title-gap: 10px;
      --adsgram-task-icon-border-radius: 10px;
      --adsgram-task-button-width: 82px;
    }

    .task-btn-slot {
      background: #4b4f57;
      color: #ffffff;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      padding: 8px 10px;
      text-align: center;
      cursor: pointer;
    }

    .task-btn-slot.claim {
      background: #d99b26;
      color: #1e1f22;
    }

    .task-btn-slot.done {
      background: #383b42;
      color: #9ca3af;
      cursor: default;
    }

    /* Wheel Page */
    .prize-preview {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #1e1f22;
      border: 1px solid #3f4248;
      border-radius: 12px;
      padding: 8px 12px;
      margin-bottom: 14px;
      text-align: left;
    }

    .prize-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .prize-img {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      object-fit: cover;
      background: #2b2d31;
      border: 1px solid #3f4248;
    }

    .prize-name {
      font-size: 14px;
      font-weight: 600;
      color: #f3f4f6;
    }

    .prize-val {
      font-size: 12px;
      color: #9ca3af;
    }

    .wheel-wrap {
      position: relative;
      width: 220px;
      height: 220px;
      margin: 6px auto 14px;
    }

    .wheel-pointer {
      position: absolute;
      top: -6px;
      left: 50%;
      transform: translateX(-50%);
      width: 0;
      height: 0;
      border-left: 9px solid transparent;
      border-right: 9px solid transparent;
      border-top: 15px solid #f9fafb;
      z-index: 3;
      filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5));
    }

    .wheel-canvas {
      width: 220px;
      height: 220px;
      border-radius: 50%;
      display: block;
    }

    .wheel-center {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: #2b2d31;
      border: 2px solid #3f4248;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
      pointer-events: none;
    }

    .wheel-center img {
      width: 48px;
      height: 48px;
      object-fit: cover;
    }

    .bet-box {
      background: #1e1f22;
      border: 1px solid #3f4248;
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 12px;
    }

    .bet-row {
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 13px;
      margin-bottom: 8px;
      color: #d1d5db;
      font-variant-numeric: tabular-nums;
    }

    .bet-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .step-btn {
      width: 30px;
      height: 30px;
      border: 1px solid #3f4248;
      border-radius: 8px;
      background: #2b2d31;
      color: #f3f4f6;
      font-size: 16px;
      line-height: 1;
      cursor: pointer;
    }

    .step-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .bet-slider {
      flex: 1;
      accent-color: #d99b26;
      cursor: pointer;
    }

    /* Inventory Page */
    .inv-empty {
      font-size: 14px;
      color: #9ca3af;
      padding: 18px 0 8px;
    }

    .inv-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 12px;
    }

    .inv-item {
      background: #1e1f22;
      border: 1px solid #3f4248;
      border-radius: 12px;
      padding: 12px;
      text-align: left;
    }

    .inv-item-top {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    }

    .inv-item-meta {
      flex: 1;
      min-width: 0;
    }

    .inv-item-status {
      font-size: 11px;
      color: #d99b26;
      margin-top: 2px;
    }

    .inv-actions {
      display: grid;
      grid-template-columns: 1fr 1.35fr;
      gap: 8px;
    }

    .inv-btn {
      border: 1px solid #3f4248;
      border-radius: 8px;
      background: #2b2d31;
      color: #f3f4f6;
      font-size: 12px;
      font-weight: 600;
      padding: 9px 8px;
      cursor: pointer;
    }

    .inv-btn:active {
      background: #383b42;
    }

    .inv-btn.primary {
      background: #4b4f57;
      border-color: #5c616b;
      color: #ffffff;
    }

    .inv-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* Promo & Friends Page */
    .field-input {
      width: 100%;
      border: 1px solid #3f4248;
      border-radius: 10px;
      background: #1e1f22;
      color: #f3f4f6;
      font-size: 14px;
      padding: 10px 12px;
      outline: none;
    }

    .field-input:focus {
      border-color: #6b7280;
    }

    .promo-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin: 8px 0 10px;
    }

    .field-label {
      display: block;
      font-size: 11px;
      color: #9ca3af;
      text-align: left;
      margin-bottom: 4px;
    }

    .promo-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 12px;
      text-align: left;
    }

    .promo-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: #1e1f22;
      border: 1px solid #3f4248;
      border-radius: 10px;
      padding: 8px 10px;
    }

    .promo-code {
      font-size: 13px;
      font-weight: 700;
      color: #f3f4f6;
      letter-spacing: 0.4px;
    }

    .promo-meta {
      font-size: 11px;
      color: #9ca3af;
      font-variant-numeric: tabular-nums;
    }

    .promo-del {
      border: none;
      background: transparent;
      color: #9ca3af;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      padding: 2px 4px;
    }

    .hidden {
      display: none !important;
    }

    /* Bottom Navigation */
    .bottom-nav {
      position: fixed;
      bottom: 14px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 6px;
      background: #2b2d31;
      border: 1px solid #3f4248;
      border-radius: 999px;
      padding: 5px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      z-index: 15;
    }

    .nav-btn {
      border: none;
      background: transparent;
      color: #9ca3af;
      font-size: 12px;
      font-weight: 600;
      padding: 8px 11px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
    }

    .nav-btn.active {
      background: #4b4f57;
      color: #ffffff;
    }

    /* Shop Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 25;
    }

    .modal-backdrop.open {
      display: flex;
    }

    .modal {
      width: 100%;
      max-width: 300px;
      background: #2b2d31;
      border: 1px solid #3f4248;
      border-radius: 14px;
      padding: 20px;
      text-align: center;
      position: relative;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
    }

    .close-btn {
      position: absolute;
      top: 10px;
      right: 12px;
      border: none;
      background: transparent;
      color: #9ca3af;
      font-size: 20px;
      cursor: pointer;
      line-height: 1;
    }

    .offer {
      font-size: 22px;
      font-weight: 600;
      margin: 12px 0 18px;
      color: #f9fafb;
    }

    .status {
      font-size: 12px;
      color: #9ca3af;
      margin-top: 8px;
      min-height: 16px;
    }
  </style>
</head>
<body>
  <!-- Правий верхній куток: кількість троянд і кнопка + -->
  <div class="currency-bar">
    <span aria-hidden="true">🌹</span>
    <span id="roseCount" class="rose-count">0</span>
    <button id="openModalBtn" class="plus-btn" type="button" aria-label="Купити троянду">+</button>
  </div>

  <!-- Сторінка 1: Кейси та завдання -->
  <section id="pageCase" class="page active" aria-label="Кейси та завдання">
    <div class="card">
      <div id="caseIcon" class="case-icon" aria-hidden="true">🎁</div>
      <h1 class="title">Безкоштовний кейс</h1>
      <p class="subtitle">Раз на 24 год · від 1 до 10 🌹</p>
      <div id="caseResult" class="result-text"></div>
      <button id="openCaseBtn" class="action-btn" type="button">Відкрити</button>
    </div>

    <div class="card">
      <div id="paidCaseIcon" class="case-icon" aria-hidden="true">🧸</div>
      <h2 class="title">Платний кейс</h2>
      <p class="subtitle" id="paidCaseSub">3 🌹 або Мішка</p>
      <div id="paidCaseResult" class="result-text"></div>
      <button id="openPaidCaseBtn" class="action-btn" type="button">Відкрити за 5 ⭐</button>
    </div>

    <!-- Завдання: канал автора (+1 🌹) та інші канали через AdsGram (+0.2 🌹) -->
    <div class="card">
      <h2 class="title">Завдання</h2>
      <p class="subtitle">Підписуйся на канали та отримуй троянди</p>

     <!-- 1. Наш канал -->
      <div id="myChannelTaskWrap">
        <div class="task-row">
          <div>
            <div class="task-name">Наш канал</div>
            <div class="task-desc">Обов'язкова підписка</div>
          </div>
          <span class="task-reward-slot">+1 🌹</span>
        </div>
        <div class="btn-row" style="margin-bottom: 12px;">
          <button id="joinMyChannelBtn" class="secondary-btn" type="button">Підписатись</button>
          <button id="checkMyChannelBtn" class="action-btn" type="button">Перевірити</button>
        </div>
      </div>

      <!-- 1b. Канал @ultrastare -->
      <div id="channel2TaskWrap">
        <div class="task-row">
          <div>
            <div class="task-name">Канал @ultrastare</div>
            <div class="task-desc">Підписка на партнера</div>
          </div>
          <span class="task-reward-slot">+1 🌹</span>
        </div>
        <div class="btn-row" style="margin-bottom: 12px;">
          <button id="joinChannel2Btn" class="secondary-btn" type="button">Підписатись</button>
          <button id="checkChannel2Btn" class="action-btn" type="button">Перевірити</button>
        </div>
      </div>
      <div id="adsgramTaskMount"></div>
      <button id="skipAdsgramBtn" class="secondary-btn" type="button" style="margin-top:8px;">Пропустити завдання</button>
      <button id="watchAdBtn" class="action-btn" type="button" style="margin-top:8px;">Дивитись рекламу (+0.2 🌹)</button>
      <div id="taskStatus" class="status"></div>
    </div>
  </section>

  <!-- Сторінка 2: Колесо фортуни -->
  <section id="pageWheel" class="page" aria-label="Колесо фортуни">
    <div class="card">
      <div class="prize-preview">
        <div class="prize-left">
          <div class="prize-img" style="display:flex;align-items:center;justify-content:center;font-size:24px;">🧸</div>
          <div>
            <div class="prize-name">Мішка</div>
            <div class="prize-val">Приз · 15 ⭐</div>
          </div>
        </div>
      </div>

      <div class="wheel-wrap">
        <div class="wheel-pointer" aria-hidden="true"></div>
        <canvas id="wheelCanvas" class="wheel-canvas" width="440" height="440"></canvas>
        <div class="wheel-center">
          <span style="font-size:32px;line-height:1;">🧸</span>
        </div>
      </div>

      <div id="wheelResult" class="result-text"></div>

      <div class="bet-box">
        <div class="bet-row">
          <span>Ставка: <strong id="betLabel">1 🌹</strong></span>
        </div>
        <div class="bet-controls">
          <button id="betMinusBtn" class="step-btn" type="button" aria-label="Зменшити ставку">−</button>
          <input id="betSlider" class="bet-slider" type="range" min="1" max="10" step="1" value="1" aria-label="Кількість троянд">
          <button id="betPlusBtn" class="step-btn" type="button" aria-label="Збільшити ставку">+</button>
        </div>
      </div>

      <button id="spinBtn" class="action-btn" type="button">Крутити за 1 🌹</button>
    </div>
  </section>

  <!-- Сторінка 3: Інвентар -->
  <section id="pageInventory" class="page" aria-label="Інвентар">
    <div class="card">
      <h1 class="title">Інвентар</h1>
      <p class="subtitle">Твої виграні подарунки</p>
      <div id="inventoryStatus" class="status" style="margin-top:0; margin-bottom:4px;"></div>
      <div id="inventoryList" class="inv-list"></div>
      <div id="inventoryEmpty" class="inv-empty">Поки що порожньо</div>
    </div>
  </section>

  <!-- Сторінка 4: Промокоди та друзі -->
  <section id="pagePromo" class="page" aria-label="Промокоди та друзі">
    <!-- Запросити друга (+1 🌹) -->
    <div class="card">
      <h1 class="title">Запросити друга</h1>
      <p class="subtitle">Отримуй +1 🌹 за кожного нового друга</p>
      <div class="task-row" style="justify-content:center; margin-bottom:10px;">
        <span style="font-size:13px; color:#d1d5db;">Запрошено друзів: <strong id="referralsCount">0</strong></span>
      </div>
      <div class="btn-row">
        <button id="copyRefBtn" class="secondary-btn" type="button">Копіювати</button>
        <button id="shareRefBtn" class="action-btn" type="button">Поділитися</button>
      </div>
      <div id="refStatus" class="status"></div>
    </div>

    <!-- Ввести промокод -->
    <div class="card">
      <h2 class="title">Промокод</h2>
      <p class="subtitle">Введи код, щоб отримати троянди</p>
      <input id="redeemInput" class="field-input" type="text" placeholder="Наприклад: ROSE1" autocomplete="off">
      <div id="redeemStatus" class="status" style="margin-bottom:8px;"></div>
      <button id="redeemBtn" class="action-btn" type="button">Активувати</button>
    </div>

    <!-- Керування промокодами (видимо лише адміну після перевірки воркером) -->
    <div id="adminPromoCard" class="card hidden">
      <h2 class="title">Створити промокод</h2>
      <p class="subtitle">Лише для адміністратора</p>
      <label class="field-label" for="newPromoCode">Код</label>
      <input id="newPromoCode" class="field-input" type="text" placeholder="Наприклад: GIFT5" autocomplete="off">
      <div class="promo-grid">
        <div>
          <label class="field-label" for="newPromoUses">Використань</label>
          <input id="newPromoUses" class="field-input" type="number" min="1" max="10000" value="5">
        </div>
        <div>
          <label class="field-label" for="newPromoReward">Нагорода (🌹)</label>
          <input id="newPromoReward" class="field-input" type="number" min="0.1" step="0.1" max="1000" value="1">
        </div>
      </div>
      <button id="createPromoBtn" class="action-btn" type="button">Створити</button>
      <div id="createPromoStatus" class="status"></div>
      <div id="promoList" class="promo-list"></div>
    </div>
  </section>

  <!-- Навігація між сторінками -->
  <nav class="bottom-nav" aria-label="Навігація">
    <button id="navCaseBtn" class="nav-btn active" type="button">🎁 Кейс</button>
    <button id="navWheelBtn" class="nav-btn" type="button">🎡 Колесо</button>
    <button id="navInvBtn" class="nav-btn" type="button">🎒 Інвентар</button>
    <button id="navPromoBtn" class="nav-btn" type="button">🎟 Промо</button>
  </nav>

  <!-- Вікно покупки за Telegram Stars -->
  <div id="modalBackdrop" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal">
      <button id="closeModalBtn" class="close-btn" type="button" aria-label="Закрити">×</button>
      <div class="offer">1 ⭐ = 1 🌹</div>
      <button id="buyBtn" class="action-btn" type="button">Купити за 1 ⭐</button>
      <div id="statusText" class="status"></div>
    </div>
  </div>

  <script>
    (function () {
  const API_BASE = 'https://andriykow.apartemlitsey1.workers.dev';
  const BOT_USERNAME = 'Andriykow_Bot';
  const MY_CHANNEL_URL = 'https://t.me/AndriykowStars';
      const ADSGRAM_BLOCK_ID = 'task-68779'; 
      const ADSGRAM_REWARD_BLOCK_ID = '68866';
  const COOLDOWN_MS = 86400000;
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const initData = tg && tg.initData ? tg.initData : '';
  const isInsideTelegram = initData.length > 0;
  if (tg) {
    try { tg.ready(); tg.expand(); tg.setHeaderColor?.('#1e1f22'); tg.setBackgroundColor?.('#1e1f22'); } catch {}
  }
  let state = { userId: 0, isAdmin: false, roses: 0, paidCaseCredits: 0, lastFreeCaseAt: 0, myChannelClaimed: false, referralsCount: 0, inventory: [] };
  let bet = 1, isOpening = false, isOpeningPaid = false, isSpinning = false, wheelAngle = 0, cooldownTimer = null;
  const $ = (id) => document.getElementById(id);
  const roseCountEl = $('roseCount'), openModalBtn =$('openModalBtn'), closeModalBtn = $('closeModalBtn'), modalBackdrop =$('modalBackdrop'), buyBtn = $('buyBtn'), statusText =$('statusText');
  const pageCase = $('pageCase'), pageWheel =$('pageWheel'), pageInventory = $('pageInventory'), pagePromo =$('pagePromo');
  const navCaseBtn = $('navCaseBtn'), navWheelBtn =$('navWheelBtn'), navInvBtn = $('navInvBtn'), navPromoBtn =$('navPromoBtn');
const openCaseBtn = $('openCaseBtn'), caseIcon = $('caseIcon'), caseResult = $('caseResult');
      const paidCaseIcon = $('paidCaseIcon'), paidCaseSub = $('paidCaseSub'), paidCaseResult = $('paidCaseResult'), openPaidCaseBtn = $('openPaidCaseBtn');
      const myChannelTaskWrap = $('myChannelTaskWrap'), joinMyChannelBtn = $('joinMyChannelBtn'), checkMyChannelBtn = $('checkMyChannelBtn'), adsgramTaskMount = $('adsgramTaskMount'), taskStatus = $('taskStatus');
      let waitingMyChannelCheck = false, nextTaskTimer = null;
  const wheelCanvas = $('wheelCanvas'), wheelCtx = wheelCanvas.getContext('2d'), wheelResult =$('wheelResult');
  const betLabel = $('betLabel'), betSlider = $('betSlider'), betMinusBtn =$('betMinusBtn'), betPlusBtn = $('betPlusBtn'), spinBtn =$('spinBtn');
  const inventoryList = $('inventoryList'), inventoryEmpty = $('inventoryEmpty'), inventoryStatus =$('inventoryStatus');
  const referralsCountEl = $('referralsCount'), copyRefBtn =$('copyRefBtn'), shareRefBtn = $('shareRefBtn'), refStatus =$('refStatus');
  const redeemInput = $('redeemInput'), redeemStatus = $('redeemStatus'), redeemBtn =$('redeemBtn');
  const adminPromoCard = $('adminPromoCard'), newPromoCode =$('newPromoCode'), newPromoUses = $('newPromoUses'), newPromoReward =$('newPromoReward');
  const createPromoBtn = $('createPromoBtn'), createPromoStatus = $('createPromoStatus'), promoList =$('promoList');

  const fmtR = (n) => { const v = Number(n || 0); return Number.isInteger(v) ? String(v) : v.toFixed(1); };
  const fmtT = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return [Math.floor(t / 3600), Math.floor((t % 3600) / 60), t % 60].map((v) => String(v).padStart(2, '0')).join(':'); };
  async function apiPost(path, payload) {
    if (!isInsideTelegram) throw new Error('Відкрий застосунок усередині Telegram');
    const res = await fetch(`${API_BASE}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, initData }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Помилка сервера');
    return data;
  }
  function applyState(next) {
    if (!next) return;
    state = { ...state, ...next };
    updateUI(); startCooldownLoop();
    adminPromoCard.classList.toggle('hidden', !state.isAdmin);
  }
  function updateUI() {
    roseCountEl.textContent = fmtR(state.roses);
    referralsCountEl.textContent = String(state.referralsCount || 0);
    paidCaseSub.textContent = state.paidCaseCredits > 0 ? `Є оплачене відкриття: ${state.paidCaseCredits}` : '3 🌹 або Мішка';
    openPaidCaseBtn.textContent = state.paidCaseCredits > 0 ? 'Відкрити кейс' : 'Відкрити за 5 ⭐';
    if (state.myChannelClaimed) {
      const ch2Wrap = $('channel2TaskWrap');
        if (ch2Wrap) ch2Wrap.classList.toggle('hidden', Boolean(state.channel2Claimed));
          if (myChannelTaskWrap) myChannelTaskWrap.classList.add('hidden');
        } else {
          if (myChannelTaskWrap) myChannelTaskWrap.classList.remove('hidden');
          checkMyChannelBtn.disabled = false;
          checkMyChannelBtn.textContent = 'Перевірити';
        }
    const list = state.inventory || [];
    inventoryEmpty.style.display = list.length ? 'none' : 'block';
    inventoryList.innerHTML = list.map((it) => {
      const p = it.status === 'withdrawing';
      return `<div class="inv-item"><div class="inv-item-top"><div class="prize-img" style="display:flex;align-items:center;justify-content:center;font-size:24px;">🧸</div><div class="inv-item-meta"><div class="prize-name">Мішка</div><div class="prize-val">Подарунок · 15 ⭐</div>${p ? '<div class="inv-item-status">Очікує виведення</div>' : ''}</div></div><div class="inv-actions"><button class="inv-btn" type="button" data-action="withdraw" data-id="${it.id}" ${p ? 'disabled' : ''}>Вивести</button><button class="inv-btn primary" type="button" data-action="sell" data-id="${it.id}" ${p ? 'disabled' : ''}>Продати за 13 троянд</button></div></div>`;
    }).join('');
  }
  function switchPage(t) {
    pageCase.classList.toggle('active', t === 'case'); pageWheel.classList.toggle('active', t === 'wheel');
    pageInventory.classList.toggle('active', t === 'inventory'); pagePromo.classList.toggle('active', t === 'promo');
    navCaseBtn.classList.toggle('active', t === 'case'); navWheelBtn.classList.toggle('active', t === 'wheel');
    navInvBtn.classList.toggle('active', t === 'inventory'); navPromoBtn.classList.toggle('active', t === 'promo');
    if (t === 'wheel') drawWheel(wheelAngle);
    if (t === 'promo' && state.isAdmin) loadAdminPromos();
  }
  const remMs = () => state.lastFreeCaseAt ? Math.max(0, state.lastFreeCaseAt + COOLDOWN_MS - Date.now()) : 0;
  function updateCooldownUI() {
    if (isOpening) return;
    const r = remMs();
    openCaseBtn.disabled = r > 0;
    openCaseBtn.textContent = r > 0 ? `Наступний через ${fmtT(r)}` : 'Відкрити';
    if (!r && cooldownTimer) { clearInterval(cooldownTimer); cooldownTimer = null; }
  }
  function startCooldownLoop() {
    if (cooldownTimer) { clearInterval(cooldownTimer); cooldownTimer = null; }
    updateCooldownUI();
    if (remMs() > 0) cooldownTimer = setInterval(updateCooldownUI, 1000);
  }
  async function openFreeCase() {
    if (isOpening || remMs() > 0) return;
    isOpening = true; openCaseBtn.disabled = true; caseIcon.classList.add('spinning'); caseResult.textContent = '...';
    try {
      const d = await apiPost('/api/case/free', {});
      setTimeout(() => { caseIcon.classList.remove('spinning'); caseResult.textContent = `+${fmtR(d.prize)} 🌹`; applyState(d.state); isOpening = false; startCooldownLoop(); }, 700);
    } catch (e) { caseIcon.classList.remove('spinning'); caseResult.textContent = e.message; isOpening = false; updateCooldownUI(); }
  }
  async function openPaidCase() {
    if (isOpeningPaid) return;
    if (state.paidCaseCredits > 0) {
      isOpeningPaid = true; openPaidCaseBtn.disabled = true; paidCaseIcon.classList.add('spinning'); paidCaseResult.textContent = '...';
      try {
        const d = await apiPost('/api/case/paid', {});
        setTimeout(() => { paidCaseIcon.classList.remove('spinning'); paidCaseResult.textContent = d.wonBear ? 'Випав: Мішка' : 'Випало: +3 🌹'; applyState(d.state); isOpeningPaid = false; openPaidCaseBtn.disabled = false; }, 800);
      } catch (e) { paidCaseIcon.classList.remove('spinning'); paidCaseResult.textContent = e.message; isOpeningPaid = false; openPaidCaseBtn.disabled = false; }
      return;
    }
    try {
      openPaidCaseBtn.disabled = true;
      const d = await apiPost('/api/create-rose-invoice', { item: 'paid_case_5' });
      if (d.invoiceLink && tg?.openInvoice) {
        tg.openInvoice(d.invoiceLink, async (st) => {
          paidCaseResult.textContent = st === 'paid' ? 'Оплачено! Натисни «Відкрити кейс»' : 'Оплату скасовано';
          if (st === 'paid') await syncState();
          openPaidCaseBtn.disabled = false;
        }); return;
      }
    } catch (e) { paidCaseResult.textContent = e.message; }
    openPaidCaseBtn.disabled = false;
  }
  function drawWheel(rot) {
    const cx = wheelCanvas.width / 2, cy = wheelCanvas.height / 2, r = cx - 10;
    const winRad = ((bet * 6) / 100) * Math.PI * 2, s = -Math.PI / 2 + (rot * Math.PI) / 180;
    wheelCtx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);
    wheelCtx.beginPath(); wheelCtx.moveTo(cx, cy); wheelCtx.arc(cx, cy, r, s + winRad, s + Math.PI * 2); wheelCtx.closePath(); wheelCtx.fillStyle = '#383b42'; wheelCtx.fill();
    wheelCtx.beginPath(); wheelCtx.moveTo(cx, cy); wheelCtx.arc(cx, cy, r, s, s + winRad); wheelCtx.closePath(); wheelCtx.fillStyle = '#d99b26'; wheelCtx.fill();
    wheelCtx.strokeStyle = '#1e1f22'; wheelCtx.lineWidth = 4; wheelCtx.beginPath(); wheelCtx.moveTo(cx, cy); wheelCtx.lineTo(cx + Math.cos(s) * r, cy + Math.sin(s) * r); wheelCtx.moveTo(cx, cy); wheelCtx.lineTo(cx + Math.cos(s + winRad) * r, cy + Math.sin(s + winRad) * r); wheelCtx.stroke();
    wheelCtx.beginPath(); wheelCtx.arc(cx, cy, r, 0, Math.PI * 2); wheelCtx.strokeStyle = '#4b4f57'; wheelCtx.lineWidth = 6; wheelCtx.stroke();
  }
  function updateBetUI() {
    betSlider.value = String(bet); betLabel.textContent = `${bet} 🌹`;
    betMinusBtn.disabled = isSpinning || bet <= 1; betPlusBtn.disabled = isSpinning || bet >= 10; betSlider.disabled = isSpinning;
    spinBtn.textContent = `Крутити за ${bet} 🌹`; spinBtn.disabled = isSpinning; drawWheel(wheelAngle);
  }
  async function spinWheel() {
    if (isSpinning) return;
    isSpinning = true; wheelResult.textContent = 'Крутиться...'; updateBetUI();
    try {
      const d = await apiPost('/api/wheel/spin', { bet });
      const winDeg = (d.winChance / 100) * 360, won = Boolean(d.won);
      const local = won ? Math.random() * Math.max(0.5, winDeg - 2) + 1 : winDeg + Math.random() * Math.max(1, 360 - winDeg - 4) + 2;
      let dm = ((360 - local) % 360) - (((wheelAngle % 360) + 360) % 360); if (dm <= 0) dm += 360;
      const tot = 1800 + dm, sa = wheelAngle, st = performance.now();
      const anim = (now) => {
        const t = Math.min(1, (now - st) / 2800); wheelAngle = sa + tot * (1 - Math.pow(1 - t, 3)); drawWheel(wheelAngle);
        if (t < 1) requestAnimationFrame(anim);
        else { isSpinning = false; applyState(d.state); wheelResult.textContent = won ? 'Виграш! Мішка в інвентарі' : 'Не пощастило'; updateBetUI(); }
      };
      requestAnimationFrame(anim);
    } catch (e) { isSpinning = false; wheelResult.textContent = e.message; updateBetUI(); }
  }
  async function syncState() { if (isInsideTelegram) try { applyState(await apiPost('/api/sync', {})); } catch {} }
  const refLink = () => (BOT_USERNAME && state.userId) ? `https://t.me/${BOT_USERNAME}?startapp=ref_${state.userId}` : '';
  async function loadAdminPromos() {
    try {
      const d = await apiPost('/api/promo/list', {});
      promoList.innerHTML = (d.promos || []).length ? d.promos.map((p) => `<div class="promo-item"><div><div class="promo-code">${p.code}</div><div class="promo-meta">${p.used}/${p.maxUses} · +${fmtR(p.reward)} 🌹</div></div><button class="promo-del" type="button" data-del-code="${p.code}">×</button></div>`).join('') : '<div class="promo-meta" style="text-align:center;">Немає промокодів</div>';
    } catch (e) { createPromoStatus.textContent = e.message; }
  }
  navCaseBtn.onclick = () => switchPage('case'); navWheelBtn.onclick = () => switchPage('wheel'); navInvBtn.onclick = () => switchPage('inventory'); navPromoBtn.onclick = () => switchPage('promo');
  openCaseBtn.onclick = openFreeCase; openPaidCaseBtn.onclick = openPaidCase;
function openMyChannel() {
        if (!MY_CHANNEL_URL) { taskStatus.textContent = 'Вкажи посилання MY_CHANNEL_URL у коді'; return; }
        waitingMyChannelCheck = true;
        if (tg?.openTelegramLink) tg.openTelegramLink(MY_CHANNEL_URL);
        else window.open(MY_CHANNEL_URL, '_blank', 'noopener');
      }
      async function checkMyChannel() {
        if (state.myChannelClaimed) return;
        waitingMyChannelCheck = false;
        checkMyChannelBtn.disabled = true;
        taskStatus.textContent = 'Перевіряємо підписку...';
        try {
          const data = await apiPost('/api/task/my-channel', {});
          taskStatus.textContent = 'Завдання зроблено! +1 🌹';
          setTimeout(() => { applyState(data.state); mountAdsgramTask(); }, 1200);
        } catch (err) {
          taskStatus.textContent = err.message;
          checkMyChannelBtn.disabled = false;
        }
      }
      function mountAdsgramTask() {
        if (!adsgramTaskMount) return;
        if (nextTaskTimer) { clearTimeout(nextTaskTimer); nextTaskTimer = null; }
        adsgramTaskMount.innerHTML = '';
        const el = document.createElement('adsgram-task');
        el.setAttribute('data-block-id', ADSGRAM_BLOCK_ID);
        el.setAttribute('data-debug', 'false');
        el.className = 'adsgram-task-card';
        el.innerHTML = '<span slot="reward" class="task-reward-slot">+0.2 🌹</span><div slot="button" class="task-btn-slot">Перейти</div><div slot="claim" class="task-btn-slot claim">Забрати</div><div slot="done" class="task-btn-slot done">Готово</div>';
      el.addEventListener('reward', () => {
          taskStatus.textContent = 'Завдання зроблено! +0.2 🌹';
          adsgramTaskMount.innerHTML = '';
          nextTaskTimer = setTimeout(async () => {
            await syncState();
            taskStatus.textContent = '';
            mountAdsgramTask();
          }, 1500);
        });
        el.addEventListener('onBannerNotFound', () => { taskStatus.textContent = 'Зараз немає доступних завдань'; });
        el.addEventListener('onError', () => { taskStatus.textContent = 'Не вдалося завантажити завдання'; });
        el.addEventListener('onTooLongSession', () => { taskStatus.textContent = 'Перезапусти застосунок для завдань'; });
        adsgramTaskMount.appendChild(el);
      }
      joinMyChannelBtn.onclick = openMyChannel;
      checkMyChannelBtn.onclick = checkMyChannel;
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && waitingMyChannelCheck && !state.myChannelClaimed) checkMyChannel(); });
      window.addEventListener('focus', () => { if (waitingMyChannelCheck && !state.myChannelClaimed) checkMyChannel(); });
      mountAdsgramTask();
   const skipAdsgramBtn = document.getElementById('skipAdsgramBtn');
      if (skipAdsgramBtn) {
        skipAdsgramBtn.onclick = () => {
          taskStatus.textContent = 'Шукаємо інше завдання...';
          mountAdsgramTask();
          setTimeout(() => {
            if (taskStatus.textContent === 'Шукаємо інше завдання...') taskStatus.textContent = '';
          }, 1500);
        };
      }
      const watchAdBtn = document.getElementById('watchAdBtn');
      const adController = (window.Adsgram && ADSGRAM_REWARD_BLOCK_ID && !ADSGRAM_REWARD_BLOCK_ID.includes('ВСТАВ'))
        ? window.Adsgram.init({ blockId: String(ADSGRAM_REWARD_BLOCK_ID) })
        : null;
      if (watchAdBtn) {
        const joinChannel2Btn = $('joinChannel2Btn');
      const checkChannel2Btn = $('checkChannel2Btn');
      let waitingChannel2Check = false;
      async function checkChannel2() {
        if (state.channel2Claimed || !checkChannel2Btn) return;
        waitingChannel2Check = false;
        checkChannel2Btn.disabled = true;
        taskStatus.textContent = 'Перевіряємо підписку на @ultrastare...';
        try {
          const data = await apiPost('/api/task/channel-2', {});
          taskStatus.textContent = 'Завдання зроблено! +1 🌹';
          setTimeout(() => applyState(data.state), 1200);
        } catch (err) {
          taskStatus.textContent = err.message;
          checkChannel2Btn.disabled = false;
        }
      }
      if (joinChannel2Btn) {
        joinChannel2Btn.onclick = () => {
          waitingChannel2Check = true;
          const u = 'https://t.me/ultrastare';
          if (tg?.openTelegramLink) tg.openTelegramLink(u);
          else window.open(u, '_blank', 'noopener');
        };
      }
      if (checkChannel2Btn) checkChannel2Btn.onclick = checkChannel2;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && waitingChannel2Check && !state.channel2Claimed) checkChannel2();
      });
        watchAdBtn.onclick = () => {
          if (!adController) { taskStatus.textContent = 'Вкажи цифровий ADSGRAM_REWARD_BLOCK_ID'; return; }
          watchAdBtn.disabled = true;
          adController.show()
            .then(async () => {
              // Троянди нараховує лише сервер через Reward URL, тут тільки чекаємо й оновлюємо баланс
              const before = state.roses;
              taskStatus.textContent = 'Перевіряємо нагороду...';
              for (let i = 0; i < 5 && state.roses <= before; i++) {
                await new Promise((r) => setTimeout(r, 2000));
                await syncState();
              }
              taskStatus.textContent = state.roses > before
                ? 'Рекламу переглянуто: +0.2 🌹'
                : 'Нагорода ще не надійшла. Можливо, досягнуто ліміт.';
            })
            .catch(() => {
              taskStatus.textContent = 'Реклама зараз недоступна або закрита';
            })
            .finally(() => {
              watchAdBtn.disabled = false;
            });
        };
      }
  betSlider.oninput = (e) => { if (!isSpinning) { bet = Number(e.target.value); updateBetUI(); } };
  betMinusBtn.onclick = () => { if (!isSpinning && bet > 1) { bet--; updateBetUI(); } };
  betPlusBtn.onclick = () => { if (!isSpinning && bet < 10) { bet++; updateBetUI(); } };
  spinBtn.onclick = spinWheel;
  inventoryList.onclick = async (e) => {
    const b = e.target.closest('button[data-action]'); if (!b) return; b.disabled = true;
    try { applyState((await apiPost(b.dataset.action === 'sell' ? '/api/inventory/sell' : '/api/inventory/withdraw', { id: b.dataset.id })).state); inventoryStatus.textContent = b.dataset.action === 'sell' ? 'Продано: +13 🌹' : 'Заявку на виведення створено'; }
    catch (err) { inventoryStatus.textContent = err.message; b.disabled = false; }
  };
  copyRefBtn.onclick = () => { const l = refLink(); if (!l) return (refStatus.textContent = 'Вкажи BOT_USERNAME'); navigator.clipboard?.writeText(l); refStatus.textContent = 'Скопійовано'; };
  shareRefBtn.onclick = () => { const l = refLink(); if (!l) return (refStatus.textContent = 'Вкажи BOT_USERNAME'); const u = `https://t.me/share/url?url=${encodeURIComponent(l)}&text=${encodeURIComponent('Заходь у гру!')}`; tg?.openTelegramLink ? tg.openTelegramLink(u) : window.open(u, '_blank'); };
  redeemBtn.onclick = async () => { redeemBtn.disabled = true; try { const d = await apiPost('/api/promo/redeem', { code: redeemInput.value.trim().toUpperCase() }); applyState(d.state); redeemInput.value = ''; redeemStatus.textContent = `+${fmtR(d.reward)} 🌹`; } catch (e) { redeemStatus.textContent = e.message; } redeemBtn.disabled = false; };
  createPromoBtn.onclick = async () => { createPromoBtn.disabled = true; try { await apiPost('/api/promo/create', { code: newPromoCode.value.trim().toUpperCase(), maxUses: Number(newPromoUses.value), reward: Number(newPromoReward.value) }); newPromoCode.value = ''; createPromoStatus.textContent = 'Створено'; await loadAdminPromos(); } catch (e) { createPromoStatus.textContent = e.message; } createPromoBtn.disabled = false; };
  promoList.onclick = async (e) => { const b = e.target.closest('button[data-del-code]'); if (!b) return; try { await apiPost('/api/promo/delete', { code: b.dataset.delCode }); await loadAdminPromos(); } catch {} };
  openModalBtn.onclick = () => { statusText.textContent = ''; modalBackdrop.classList.add('open'); };
  closeModalBtn.onclick = () => modalBackdrop.classList.remove('open');
  modalBackdrop.onclick = (e) => { if (e.target === modalBackdrop) modalBackdrop.classList.remove('open'); };
  buyBtn.onclick = async () => {
    buyBtn.disabled = true;
    try {
      const d = await apiPost('/api/create-rose-invoice', { item: 'rose_1' });
      if (d.invoiceLink && tg?.openInvoice) tg.openInvoice(d.invoiceLink, async (st) => { if (st === 'paid') { await syncState(); modalBackdrop.classList.remove('open'); } else statusText.textContent = 'Оплату скасовано'; });
    } catch (e) { statusText.textContent = e.message; }
    buyBtn.disabled = false;
  };
  updateUI(); updateBetUI(); startCooldownLoop(); syncState();
})();
  </script>
</body>
</html>
