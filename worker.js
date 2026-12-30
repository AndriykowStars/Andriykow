const COOLDOWN_MS = 24 * 60 * 60 * 1000;
const CASE_REWARDS = [
  { amountX10: 10, chance: 92 },
  { amountX10: 20, chance: 2.5 },
  { amountX10: 30, chance: 1.8 },
  { amountX10: 40, chance: 1.3 },
  { amountX10: 50, chance: 0.9 },
  { amountX10: 60, chance: 0.6 },
  { amountX10: 70, chance: 0.4 },
  { amountX10: 80, chance: 0.25 },
  { amountX10: 90, chance: 0.15 },
  { amountX10: 100, chance: 0.1 },
];

function corsHeaders(origin, allowedOrigin) {
  return {
    'Access-Control-Allow-Origin': allowedOrigin || origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

function formatRosesFromX10(x10) {
  return Number((x10 / 10).toFixed(1));
}

function rollFreeCaseX10() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  const r = (buf[0] / 0x100000000) * 100;
  let cumulative = 0;
  for (const item of CASE_REWARDS) {
    cumulative += item.chance;
    if (r < cumulative) return item.amountX10;
  }
  return 10;
}

function secureRandomPercent() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return (buf[0] / 0x100000000) * 100;
}

async function telegramApi(botToken, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function verifyInitData(initData, botToken) {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;

  params.delete('hash');
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const enc = new TextEncoder();
  const secretKey = await crypto.subtle.importKey(
    'raw',
    enc.encode('WebAppData'),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const secretHash = await crypto.subtle.sign('HMAC', secretKey, enc.encode(botToken));

  const hmacKey = await crypto.subtle.importKey(
    'raw',
    secretHash,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', hmacKey, enc.encode(dataCheckString));
  const expectedHex = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  if (expectedHex !== hash) return null;

  const authDate = Number(params.get('auth_date') || 0);
  if (authDate && Math.abs(Date.now() / 1000 - authDate) > 86400) {
    return null;
  }

  let user = null;
  try {
    user = JSON.parse(params.get('user') || 'null');
  } catch (e) {
    return null;
  }
  if (!user || !user.id) return null;

  return {
    user,
    startParam: params.get('start_param') || '',
  };
}

async function getOrCreateUser(env, userId, startParam) {
  const existing = await env.DB.prepare('SELECT * FROM users WHERE user_id = ?')
    .bind(userId)
    .first();

  if (existing) return existing;

  const now = Date.now();
  let referredBy = null;

  if (startParam && startParam.startsWith('ref_')) {
    const candidate = Number(startParam.slice(4));
    if (Number.isInteger(candidate) && candidate > 0 && candidate !== userId) {
      const inviter = await env.DB.prepare('SELECT user_id FROM users WHERE user_id = ?')
        .bind(candidate)
        .first();
      if (inviter) referredBy = candidate;
    }
  }

  await env.DB.prepare(
    'INSERT OR IGNORE INTO users (user_id, roses_x10, paid_case_credits, last_free_case_at, my_channel_claimed, referred_by, referrals_count, created_at) VALUES (?, 0, 0, 0, 0, ?, 0, ?)'
  )
    .bind(userId, referredBy, now)
    .run();

  if (referredBy) {
    await env.DB.prepare(
      'UPDATE users SET roses_x10 = roses_x10 + 10, referrals_count = referrals_count + 1 WHERE user_id = ?'
    )
      .bind(referredBy)
      .run();
  }

  return env.DB.prepare('SELECT * FROM users WHERE user_id = ?').bind(userId).first();
}

async function buildClientState(env, userId) {
  const user = await env.DB.prepare('SELECT * FROM users WHERE user_id = ?')
    .bind(userId)
    .first();
  const invRes = await env.DB.prepare(
    "SELECT id, item_type, status FROM inventory WHERE user_id = ? AND status != 'sold' ORDER BY created_at DESC"
  )
    .bind(userId)
    .all();

  const isAdmin = Boolean(env.ADMIN_ID && String(userId) === String(env.ADMIN_ID));
  const ch2 = await env.DB.prepare(
    "SELECT 1 AS ok FROM adsgram_claims WHERE user_id = ? AND block_id = 'channel:@ultrastare' LIMIT 1"
  ).bind(userId).first();

  // Ліміт реклами: 10 нагород за 24 години
  const claimsRes = await env.DB.prepare(
    'SELECT claimed_at FROM adsgram_claims WHERE user_id = ? AND claimed_at > ? ORDER BY claimed_at ASC'
  ).bind(userId, Date.now() - 24 * 60 * 60 * 1000).all();
  const claims = claimsRes.results || [];
  const adLeft = Math.max(0, 10 - claims.length);
  const adWaitMs = adLeft > 0 ? 0 : Math.max(0, claims[claims.length - 10].claimed_at + 24 * 60 * 60 * 1000 - Date.now());

  const activeMines = await env.DB.prepare(
    "SELECT bet_x10, mines_count, revealed_json, multiplier_x100, status FROM mines_games WHERE user_id = ? AND status = 'active'"
  ).bind(userId).first();
  const activeRocket = await env.DB.prepare(
    "SELECT bet_x10, auto_cashout_x100, started_at, status FROM rocket_games WHERE user_id = ? AND status = 'active'"
  ).bind(userId).first();
  return {
    adLeft,
    adWaitMs,
    userId,
    isAdmin,
    roses: formatRosesFromX10(user.roses_x10),
    paidCaseCredits: user.paid_case_credits,
    lastFreeCaseAt: user.last_free_case_at,
    myChannelClaimed: Boolean(user.my_channel_claimed),
    channel2Claimed: Boolean(ch2),
    referralsCount: user.referrals_count,
    inventory: invRes.results || [],
    activeMines: activeMines ? {
      bet: formatRosesFromX10(activeMines.bet_x10),
      minesCount: activeMines.mines_count,
      revealed: JSON.parse(activeMines.revealed_json),
      multiplier: activeMines.multiplier_x100 / 100,
    } : null,
    activeRocket: activeRocket ? {
      bet: formatRosesFromX10(activeRocket.bet_x10),
      autoCashout: activeRocket.auto_cashout_x100 ? activeRocket.auto_cashout_x100 / 100 : null,
      startedAt: activeRocket.started_at,
    } : null,
  };
}
  function calcMinesMultiplierX100(minesCount, revealedCount) {
  if (revealedCount <= 0) return 100;
  const tables = {
    5: [120, 140, 170, 200, 300, 450, 600, 800, 1100, 1500, 2000, 2700, 3600, 5000, 7000, 10000, 15000, 22000, 32000, 50000],
    10: [140, 200, 300, 600, 900, 1800, 2700, 5400, 8100, 16200, 24000, 48000, 72000, 144000, 216000],
    15: [160, 320, 480, 960, 1440, 2880, 4320, 8640, 12960, 25920],
    20: [200, 400, 800, 1600, 3200],
  };
  const arr = tables[minesCount] || tables[5];
  return arr[Math.min(revealedCount - 1, arr.length - 1)];
}

function generateMinesPositions(count) {
  const arr = Array.from({ length: 25 }, (_, i) => i);
  const buf = new Uint32Array(25);
  crypto.getRandomValues(buf);
  for (let i = 24; i > 0; i--) {
    const j = buf[i] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

function generateRocketCrashX100() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  const r = Math.max(0.0001, buf[0] / 0x100000000);
  // 5% шанс моментального крашу ~1.00x, інакше плавний розподіл
  if (r < 0.05) return 100;
  const raw = Math.floor((0.94 / (1 - r)) * 100);
  return Math.max(101, Math.min(raw, 2500)); // від 1.01x до 25.00x
}

function getRocketMultAtTimeX100(elapsedMs) {
  const t = Math.max(0, elapsedMs) / 1000;
  return Math.floor(100 * Math.pow(1.18, t * 2.2));
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const headers = corsHeaders(origin, env.ALLOWED_ORIGIN);
    // S2S Reward URL від AdsGram (GET)
    if (request.method === 'GET' && url.pathname === '/adsgram/reward') {
      const key = url.searchParams.get('key') || '';
      const rawUserId = url.searchParams.get('userid') || '';
      if (!env.ADSGRAM_REWARD_SECRET || key !== env.ADSGRAM_REWARD_SECRET) {
        return new Response('Forbidden', { status: 403 });
      }
      const tgUserId = Number(rawUserId);
      if (!Number.isInteger(tgUserId) || tgUserId <= 0) {
        return new Response('Bad userId', { status: 400 });
      }

      const now = Date.now();
      const dayAgo = now - 24 * 60 * 60 * 1000;
      const daily = await env.DB.prepare(
        'SELECT COUNT(*) AS cnt FROM adsgram_claims WHERE user_id = ? AND claimed_at > ?'
      ).bind(tgUserId, dayAgo).first();
      if ((daily?.cnt || 0) >= 10) return new Response('Limit reached', { status: 200 });

      const last = await env.DB.prepare(
        'SELECT claimed_at FROM adsgram_claims WHERE user_id = ? ORDER BY claimed_at DESC LIMIT 1'
      ).bind(tgUserId).first();
      if (last && now - last.claimed_at < 15000) return new Response('Cooldown', { status: 200 });

      await env.DB.prepare('INSERT INTO adsgram_claims (user_id, block_id, claimed_at) VALUES (?, ?, ?)')
        .bind(tgUserId, 's2s-reward', now).run();
      await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + 2 WHERE user_id = ?')
        .bind(tgUserId).run();
      return new Response('OK', { status: 200 });
    }
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (url.pathname === '/webhook' && request.method === 'POST') {
      if (!env.WEBHOOK_SECRET || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.WEBHOOK_SECRET) {
        return new Response('Forbidden', { status: 403 });
      }
      try {
        const update = await request.json();

        if (update.pre_checkout_query) {
          await telegramApi(env.BOT_TOKEN, 'answerPreCheckoutQuery', {
            pre_checkout_query_id: update.pre_checkout_query.id,
            ok: true,
          });
        }

        if (update.message?.text?.startsWith('/start')) {
          await telegramApi(env.BOT_TOKEN, 'sendMessage', {
            chat_id: update.message.chat.id,
            text: 'Привіт хочеш заробити зірки тобі сюди!',
            reply_markup: {
              inline_keyboard: [
                [
                  { text: 'Грати', url: 'https://t.me/Andriykow_Bot/a_nd_riy_kow' },
                  { text: 'Канал', url: 'https://t.me/AndriykowStars' },
                ],
              ],
            },
          });
        }

        if (update.message && update.message.successful_payment) {
          const sp = update.message.successful_payment;
          const chargeId = sp.telegram_payment_charge_id;
          const payload = String(sp.invoice_payload || '');
          const parts = payload.split(':');
          const item = parts[0];
          const userId = Number(parts[1] || update.message.from?.id);

          const ins = await env.DB.prepare(
            'INSERT OR IGNORE INTO payments (telegram_charge_id, user_id, item, stars, created_at) VALUES (?, ?, ?, ?, ?)'
          )
            .bind(chargeId, userId, item, sp.total_amount || 0, Date.now())
            .run();

          if (ins.meta && ins.meta.changes > 0 && userId > 0) {
            await getOrCreateUser(env, userId, '');
            if (item === 'rose_1' && sp.total_amount === 1) {
              await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + 10 WHERE user_id = ?')
                .bind(userId)
                .run();
            } else if (item === 'paid_case_5' && sp.total_amount === 5) {
              await env.DB.prepare(
                'UPDATE users SET paid_case_credits = paid_case_credits + 1 WHERE user_id = ?'
              )
                .bind(userId)
                .run();
            }
          }
        }
      } catch (err) {}
      return new Response('OK', { status: 200 });
    }

    if (url.pathname.startsWith('/api/') && request.method === 'POST') {
      if (!env.BOT_TOKEN || !env.DB) {
        return json({ error: 'Сервер не налаштовано (BOT_TOKEN або D1 DB)' }, 500, headers);
      }

      let body = {};
      try {
        body = await request.json();
      } catch (e) {
        return json({ error: 'Некоректний JSON' }, 400, headers);
      }

      const verified = await verifyInitData(body.initData, env.BOT_TOKEN);
      if (!verified) {
        return json({ error: 'Недійсний підпис Telegram' }, 401, headers);
      }

      const userId = verified.user.id;
      const isAdmin = Boolean(env.ADMIN_ID && String(userId) === String(env.ADMIN_ID));
      await getOrCreateUser(env, userId, verified.startParam);

      if (url.pathname === '/api/sync') {
        const state = await buildClientState(env, userId);
        return json(state, 200, headers);
      }

      if (url.pathname === '/api/create-rose-invoice') {
        const isPaidCase = body.item === 'paid_case_5';
        const item = isPaidCase ? 'paid_case_5' : 'rose_1';
        const stars = isPaidCase ? 5 : 1;

        const result = await telegramApi(env.BOT_TOKEN, 'createInvoiceLink', {
          title: isPaidCase ? 'Платний кейс' : '1 троянда',
          description: isPaidCase
            ? 'Відкриття платного кейсу за 5 Telegram Stars'
            : 'Обмін 1 Telegram Star на 1 троянду у грі',
          payload: `${item}:${userId}:${Date.now()}`,
          currency: 'XTR',
          provider_token: '',
          prices: [{ label: isPaidCase ? 'Платний кейс' : '1 троянда', amount: stars }],
        });

        if (!result.ok || !result.result) {
          return json({ error: result.description || 'Помилка створення інвойсу' }, 502, headers);
        }
        return json({ invoiceLink: result.result }, 200, headers);
      }

      if (url.pathname === '/api/case/free') {
        const now = Date.now();
        const user = await env.DB.prepare('SELECT last_free_case_at FROM users WHERE user_id = ?')
          .bind(userId)
          .first();

        if (user.last_free_case_at + COOLDOWN_MS > now) {
          return json({ error: 'Кейс ще на перезарядці' }, 429, headers);
        }

        const prizeX10 = rollFreeCaseX10();
        const upd = await env.DB.prepare(
          'UPDATE users SET roses_x10 = roses_x10 + ?, last_free_case_at = ? WHERE user_id = ? AND last_free_case_at <= ?'
        )
          .bind(prizeX10, now, userId, now - COOLDOWN_MS)
          .run();

        if (!upd.meta || upd.meta.changes === 0) {
          return json({ error: 'Кейс уже відкрито' }, 429, headers);
        }

        const state = await buildClientState(env, userId);
        return json({ prize: formatRosesFromX10(prizeX10), state }, 200, headers);
      }

      if (url.pathname === '/api/case/paid') {
        const upd = await env.DB.prepare(
          'UPDATE users SET paid_case_credits = paid_case_credits - 1 WHERE user_id = ? AND paid_case_credits > 0'
        )
          .bind(userId)
          .run();

        if (!upd.meta || upd.meta.changes === 0) {
          return json({ error: 'Спочатку оплати відкриття кейсу (5 ⭐)' }, 402, headers);
        }

        const wonBear = secureRandomPercent() < 30;
        if (wonBear) {
          const itemId = `bear_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
          await env.DB.prepare(
            "INSERT INTO inventory (id, user_id, item_type, status, created_at) VALUES (?, ?, 'bear', 'owned', ?)"
          )
            .bind(itemId, userId, Date.now())
            .run();
        } else {
          await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + 30 WHERE user_id = ?')
            .bind(userId)
            .run();
        }

        const state = await buildClientState(env, userId);
        return json({ wonBear, rosesWon: wonBear ? 0 : 3, state }, 200, headers);
      }

      if (url.pathname === '/api/task/my-channel') {
        if (!env.MY_CHANNEL_ID) {
          return json({ error: 'Канал ще не налаштовано на сервері' }, 500, headers);
        }

        const user = await env.DB.prepare('SELECT my_channel_claimed FROM users WHERE user_id = ?')
          .bind(userId)
          .first();
        if (user.my_channel_claimed) {
          return json({ error: 'Нагороду за цей канал уже отримано' }, 409, headers);
        }

        const memberRes = await telegramApi(env.BOT_TOKEN, 'getChatMember', {
          chat_id: env.MY_CHANNEL_ID,
          user_id: userId,
        });

        const status = memberRes?.result?.status;
        const subscribed = ['member', 'administrator', 'creator'].includes(status);
        if (!subscribed) {
          return json({ error: 'Спочатку підпишись на канал' }, 400, headers);
        }

        const upd = await env.DB.prepare(
          'UPDATE users SET roses_x10 = roses_x10 + 10, my_channel_claimed = 1 WHERE user_id = ? AND my_channel_claimed = 0'
        )
          .bind(userId)
          .run();

        if (!upd.meta || upd.meta.changes === 0) {
          return json({ error: 'Вже отримано' }, 409, headers);
        }

        const state = await buildClientState(env, userId);
        return json({ reward: 1, state }, 200, headers);
      }
      if (url.pathname === '/api/task/channel-2') {
        const done = await env.DB.prepare(
          "SELECT 1 AS ok FROM adsgram_claims WHERE user_id = ? AND block_id = 'channel:@ultrastare' LIMIT 1"
        ).bind(userId).first();
        if (done) return json({ error: 'Вже отримано' }, 409, headers);

        const member = await telegramApi(env.BOT_TOKEN, 'getChatMember', {
          chat_id: '@ultrastare',
          user_id: userId,
        });
        const status = member?.result?.status;
        if (!['member', 'administrator', 'creator'].includes(status)) {
          return json({ error: 'Ти ще не підписався на @ultrastare' }, 400, headers);
        }

        await env.DB.prepare('INSERT INTO adsgram_claims (user_id, block_id, claimed_at) VALUES (?, ?, ?)')
          .bind(userId, 'channel:@ultrastare', Date.now())
          .run();
        await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + 10 WHERE user_id = ?')
          .bind(userId)
          .run();

        const state = await buildClientState(env, userId);
        return json({ reward: 1, state }, 200, headers);
      }
   if (url.pathname === '/api/wheel/spin') {
        const bet = Math.floor(Number(body.bet));
        if (!Number.isInteger(bet) || bet < 1 || bet > 10) {
          return json({ error: 'Ставка має бути від 1 до 10 🌹' }, 400, headers);
        }

        const costX10 = bet * 10;
        const upd = await env.DB.prepare(
          'UPDATE users SET roses_x10 = roses_x10 - ? WHERE user_id = ? AND roses_x10 >= ?'
        )
          .bind(costX10, userId, costX10)
          .run();

        if (!upd.meta || upd.meta.changes === 0) {
          return json({ error: 'Недостатньо троянд' }, 400, headers);
        }

        const winChance = bet * 6;
        const won = secureRandomPercent() < winChance;

        if (won) {
          const itemId = `bear_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
          await env.DB.prepare(
            "INSERT INTO inventory (id, user_id, item_type, status, created_at) VALUES (?, ?, 'bear', 'owned', ?)"
          )
            .bind(itemId, userId, Date.now())
            .run();
        }

        const state = await buildClientState(env, userId);
        return json({ won, winChance, state }, 200, headers);
      }

      if (url.pathname === '/api/inventory/sell') {
        const id = String(body.id || '');
        const upd = await env.DB.prepare(
          "UPDATE inventory SET status = 'sold' WHERE id = ? AND user_id = ? AND status = 'owned'"
        )
          .bind(id, userId)
          .run();

        if (!upd.meta || upd.meta.changes === 0) {
          return json({ error: 'Подарунок недоступний для продажу' }, 400, headers);
        }

        await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + 130 WHERE user_id = ?')
          .bind(userId)
          .run();

        const state = await buildClientState(env, userId);
        return json({ state }, 200, headers);
      }

      if (url.pathname === '/api/inventory/withdraw') {
        const id = String(body.id || '');
        const upd = await env.DB.prepare(
          "UPDATE inventory SET status = 'withdrawing' WHERE id = ? AND user_id = ? AND status = 'owned'"
        )
          .bind(id, userId)
          .run();

        if (!upd.meta || upd.meta.changes === 0) {
          return json({ error: 'Подарунок недоступний для виведення' }, 400, headers);
        }

        if (env.ADMIN_ID) {
          const uname = verified.user.username ? `@${verified.user.username}` : `id:${userId}`;
          await telegramApi(env.BOT_TOKEN, 'sendMessage', {
            chat_id: env.ADMIN_ID,
            text: `🎁 Заявка на виведення Мішки!\nГравець: ${uname} (${userId})\nID подарунка: ${id}`,
          });
        }

        const state = await buildClientState(env, userId);
        return json({ state }, 200, headers);
      }

      if (url.pathname === '/api/promo/redeem') {
        const code = String(body.code || '').trim().toUpperCase();
        if (!code) return json({ error: 'Введи промокод' }, 400, headers);

        const promo = await env.DB.prepare('SELECT * FROM promos WHERE code = ?').bind(code).first();
        if (!promo) return json({ error: 'Промокод не знайдено' }, 404, headers);

        const ins = await env.DB.prepare(
          'INSERT OR IGNORE INTO promo_uses (code, user_id, used_at) VALUES (?, ?, ?)'
        )
          .bind(code, userId, Date.now())
          .run();

        if (!ins.meta || ins.meta.changes === 0) {
          return json({ error: 'Ти вже активував цей промокод' }, 409, headers);
        }

        const upd = await env.DB.prepare(
          'UPDATE promos SET used_count = used_count + 1 WHERE code = ? AND used_count < max_uses'
        )
          .bind(code)
          .run();

        if (!upd.meta || upd.meta.changes === 0) {
          await env.DB.prepare('DELETE FROM promo_uses WHERE code = ? AND user_id = ?')
            .bind(code, userId)
            .run();
          return json({ error: 'Ліміт використань вичерпано' }, 409, headers);
        }

        await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + ? WHERE user_id = ?')
          .bind(promo.reward_x10, userId)
          .run();

        const state = await buildClientState(env, userId);
        return json({ reward: formatRosesFromX10(promo.reward_x10), state }, 200, headers);
      }

      if (url.pathname === '/api/promo/list') {
        if (!isAdmin) return json({ error: 'Доступ лише для адміна' }, 403, headers);
        const list = await env.DB.prepare('SELECT code, max_uses, used_count, reward_x10 FROM promos ORDER BY created_at DESC').all();
        const items = (list.results || []).map((p) => ({
          code: p.code,
          maxUses: p.max_uses,
          used: p.used_count,
          reward: formatRosesFromX10(p.reward_x10),
        }));
        return json({ promos: items }, 200, headers);
      }

      if (url.pathname === '/api/promo/create') {
        if (!isAdmin) return json({ error: 'Доступ лише для адміна' }, 403, headers);
        const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
        const maxUses = Math.floor(Number(body.maxUses));
        const reward = Number(body.reward);
        const rewardX10 = Math.round(reward * 10);

        if (!code || code.length < 2) return json({ error: 'Некоректний код' }, 400, headers);
        if (!Number.isInteger(maxUses) || maxUses < 1) return json({ error: 'Вкажи ліміт використань' }, 400, headers);
        if (!Number.isFinite(rewardX10) || rewardX10 < 1) return json({ error: 'Вкажи нагороду від 0.1 🌹' }, 400, headers);

        try {
          await env.DB.prepare(
            'INSERT INTO promos (code, max_uses, used_count, reward_x10, created_at) VALUES (?, ?, 0, ?, ?)'
          )
            .bind(code, maxUses, rewardX10, Date.now())
            .run();
        } catch (e) {
          return json({ error: 'Такий промокод уже існує' }, 409, headers);
        }

        return json({ ok: true }, 200, headers);
      }
      if (url.pathname === '/api/promo/delete') {
        if (!isAdmin) return json({ error: 'Доступ лише для адміна' }, 403, headers);
        const code = String(body.code || '').trim().toUpperCase();
        await env.DB.prepare('DELETE FROM promos WHERE code = ?').bind(code).run();
        return json({ ok: true }, 200, headers);
      }
// === МІНИ ===
      if (url.pathname === '/api/mines/start') {
        const bet = Number(body.bet);
        const minesCount = Number(body.minesCount);
        const betX10 = Math.round(bet * 10);
        if (![5, 10, 15, 20].includes(minesCount)) {
          return json({ error: 'Обери 5, 10, 15 або 20 мін' }, 400, headers);
        }
        if (!Number.isFinite(betX10) || betX10 < 10) {
          return json({ error: 'Мінімальна ставка — 1 🌹' }, 400, headers);
        }
        const existing = await env.DB.prepare(
          "SELECT status FROM mines_games WHERE user_id = ? AND status = 'active'"
        ).bind(userId).first();
        if (existing) return json({ error: 'Спочатку заверши поточну гру' }, 409, headers);

        const upd = await env.DB.prepare(
          'UPDATE users SET roses_x10 = roses_x10 - ? WHERE user_id = ? AND roses_x10 >= ?'
        ).bind(betX10, userId, betX10).run();
        if (!upd.meta || upd.meta.changes === 0) {
          return json({ error: 'Недостатньо троянд' }, 400, headers);
        }

        const mines = generateMinesPositions(minesCount);
        await env.DB.prepare(
          "INSERT OR REPLACE INTO mines_games (user_id, bet_x10, mines_count, mines_json, revealed_json, multiplier_x100, status, created_at) VALUES (?, ?, ?, ?, '[]', 100, 'active', ?)"
        ).bind(userId, betX10, minesCount, JSON.stringify(mines), Date.now()).run();

        const state = await buildClientState(env, userId);
        return json({ ok: true, state }, 200, headers);
      }

      if (url.pathname === '/api/mines/reveal') {
        const index = Number(body.index);
        if (!Number.isInteger(index) || index < 0 || index > 24) {
          return json({ error: 'Некоректна клітинка' }, 400, headers);
        }
        const game = await env.DB.prepare(
          "SELECT * FROM mines_games WHERE user_id = ? AND status = 'active'"
        ).bind(userId).first();
        if (!game) return json({ error: 'Немає активної гри' }, 400, headers);

        const mines = JSON.parse(game.mines_json);
        const revealed = JSON.parse(game.revealed_json);
        if (revealed.includes(index)) {
          return json({ error: 'Клітинка вже відкрита' }, 400, headers);
        }

        if (mines.includes(index)) {
          await env.DB.prepare("UPDATE mines_games SET status = 'lost' WHERE user_id = ?")
            .bind(userId).run();
          const state = await buildClientState(env, userId);
          return json({ hitMine: true, mines, state }, 200, headers);
        }

        revealed.push(index);
        const multX100 = calcMinesMultiplierX100(game.mines_count, revealed.length);
        const safeTotal = 25 - game.mines_count;

        if (revealed.length >= safeTotal) {
          const winX10 = Math.floor((game.bet_x10 * multX100) / 1000) * 10; // лише цілі троянди
          await env.DB.prepare("UPDATE mines_games SET status = 'won', revealed_json = ?, multiplier_x100 = ? WHERE user_id = ?")
            .bind(JSON.stringify(revealed), multX100, userId).run();
          await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + ? WHERE user_id = ?')
            .bind(winX10, userId).run();
          const state = await buildClientState(env, userId);
          return json({ hitMine: false, completed: true, win: formatRosesFromX10(winX10), multiplier: multX100 / 100, revealed, mines, state }, 200, headers);
        }

        await env.DB.prepare('UPDATE mines_games SET revealed_json = ?, multiplier_x100 = ? WHERE user_id = ?')
          .bind(JSON.stringify(revealed), multX100, userId).run();
        const state = await buildClientState(env, userId);
        return json({ hitMine: false, completed: false, multiplier: multX100 / 100, revealed, state }, 200, headers);
      }

      if (url.pathname === '/api/mines/cashout') {
        const game = await env.DB.prepare(
          "SELECT * FROM mines_games WHERE user_id = ? AND status = 'active'"
        ).bind(userId).first();
        if (!game) return json({ error: 'Немає активної гри' }, 400, headers);

        const revealed = JSON.parse(game.revealed_json);
        if (revealed.length === 0) return json({ error: 'Відкрий хоча б 1 клітинку' }, 400, headers);

        const winX10 = Math.floor((game.bet_x10 * game.multiplier_x100) / 1000) * 10; // лише цілі троянди
        const mines = JSON.parse(game.mines_json);
        await env.DB.prepare("UPDATE mines_games SET status = 'cashed' WHERE user_id = ?")
          .bind(userId).run();
        await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + ? WHERE user_id = ?')
          .bind(winX10, userId).run();

        const state = await buildClientState(env, userId);
        return json({ win: formatRosesFromX10(winX10), multiplier: game.multiplier_x100 / 100, mines, state }, 200, headers);
      }

      // === РАКЕТА ===
      if (url.pathname === '/api/rocket/start') {
        const bet = Number(body.bet);
        const betX10 = Math.round(bet * 10);
        const autoCashout = body.autoCashout ? Math.round(Number(body.autoCashout) * 100) : null;
        if (!Number.isFinite(betX10) || betX10 < 10) {
          return json({ error: 'Мінімальна ставка — 1 🌹' }, 400, headers);
        }
        const upd = await env.DB.prepare(
          'UPDATE users SET roses_x10 = roses_x10 - ? WHERE user_id = ? AND roses_x10 >= ?'
        ).bind(betX10, userId, betX10).run();
        if (!upd.meta || upd.meta.changes === 0) {
          return json({ error: 'Недостатньо троянд' }, 400, headers);
        }

        const crashX100 = generateRocketCrashX100();
        const startedAt = Date.now();
        await env.DB.prepare(
          "INSERT OR REPLACE INTO rocket_games (user_id, bet_x10, crash_x100, auto_cashout_x100, started_at, status) VALUES (?, ?, ?, ?, ?, 'active')"
        ).bind(userId, betX10, crashX100, autoCashout, startedAt).run();

        const state = await buildClientState(env, userId);
        return json({ ok: true, startedAt, state }, 200, headers);
      }

      if (url.pathname === '/api/rocket/check') {
        const game = await env.DB.prepare(
          "SELECT * FROM rocket_games WHERE user_id = ? AND status = 'active'"
        ).bind(userId).first();
        if (!game) return json({ active: false }, 200, headers);

        const currentX100 = getRocketMultAtTimeX100(Date.now() - game.started_at);

        // Якщо спрацював автовивід і ракета ще не впала
        if (game.auto_cashout_x100 && currentX100 >= game.auto_cashout_x100 && game.auto_cashout_x100 <= game.crash_x100) {
          const winX10 = Math.floor((game.bet_x10 * game.auto_cashout_x100) / 1000) * 10; // лише цілі троянди
          await env.DB.prepare("UPDATE rocket_games SET status = 'cashed' WHERE user_id = ?").bind(userId).run();
          await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + ? WHERE user_id = ?').bind(winX10, userId).run();
          const state = await buildClientState(env, userId);
          return json({ active: false, cashed: true, auto: true, multiplier: game.auto_cashout_x100 / 100, win: formatRosesFromX10(winX10), state }, 200, headers);
        }

        // Якщо ракета впала
        if (currentX100 >= game.crash_x100) {
          await env.DB.prepare("UPDATE rocket_games SET status = 'crashed' WHERE user_id = ?").bind(userId).run();
          const state = await buildClientState(env, userId);
          return json({ active: false, crashed: true, crashAt: game.crash_x100 / 100, state }, 200, headers);
        }

        return json({ active: true, multiplier: currentX100 / 100 }, 200, headers);
      }

      if (url.pathname === '/api/rocket/cashout') {
        const game = await env.DB.prepare(
          "SELECT * FROM rocket_games WHERE user_id = ? AND status = 'active'"
        ).bind(userId).first();
        if (!game) return json({ error: 'Ракета не запущена' }, 400, headers);

        const currentX100 = getRocketMultAtTimeX100(Date.now() - game.started_at);
        if (currentX100 >= game.crash_x100) {
          await env.DB.prepare("UPDATE rocket_games SET status = 'crashed' WHERE user_id = ?").bind(userId).run();
          const state = await buildClientState(env, userId);
          return json({ crashed: true, crashAt: game.crash_x100 / 100, state }, 200, headers);
        }

        const winX10 = Math.floor((game.bet_x10 * currentX100) / 1000) * 10; // лише цілі троянди
        await env.DB.prepare("UPDATE rocket_games SET status = 'cashed' WHERE user_id = ?").bind(userId).run();
        await env.DB.prepare('UPDATE users SET roses_x10 = roses_x10 + ? WHERE user_id = ?').bind(winX10, userId).run();
        const state = await buildClientState(env, userId);
        return json({ cashed: true, multiplier: currentX100 / 100, win: formatRosesFromX10(winX10), state }, 200, headers);
      }
      return json({ error: 'Невідомий маршрут' }, 404, headers);
    }

    return new Response('Rose Mini App Worker працює', { status: 200, headers });
  },
};
