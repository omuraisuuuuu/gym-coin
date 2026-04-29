# Gym Coin (GC) — Гайд для тестировщика

## Что нужно установить

1. **Node.js** — скачай с https://nodejs.org (версия LTS)
2. **Git** — скачай с https://git-scm.com
3. **MetaMask** — расширение для браузера Chrome/Firefox: https://metamask.io

---

## Шаг 1. Клонируй проект

```bash
git clone https://github.com/omuraisuuuuu/gym-coin.git
cd gym-coin
npm install
```

---

## Шаг 2. Настрой MetaMask

### Создай кошелёк
1. Открой MetaMask в браузере → **Create a new wallet**
2. Придумай пароль → сохрани seed phrase (12 слов) в надёжном месте
3. Создай **второй аккаунт** специально для тестов:
   - Кликни на иконку аккаунта (вверху справа)
   - **Add account** → **Add a new Ethereum account**
   - Назови `Test`

### Включи тестовые сети
1. В MetaMask → Settings → Advanced → **Show test networks** → включи
2. Вверху переключи сеть на **Sepolia**

### Скопируй адрес тестового аккаунта
В MetaMask выбери тестовый аккаунт → кликни на адрес `0x...` под именем — скопируется в буфер.

### Получи бесплатный Sepolia ETH
1. Зайди на https://cloud.google.com/application/web3/faucet/ethereum/sepolia
2. Войди через Google
3. Вставь адрес тестового аккаунта → нажми **Request**
4. Через ~30 секунд придёт 0.05 ETH

> Если Google Faucet не работает, используй запасной: https://sepolia-faucet.pk910.de

---

## Шаг 3. Настрой `.env`

```bash
cp .env.example .env
```

Открой `.env` и заполни:
```
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/ТВО_Й_КЛЮЧ
PRIVATE_KEY=0xТВОЙ_ПРИВАТНЫЙ_КЛЮЧ
ETHERSCAN_API_KEY=
```

### Получить SEPOLIA_RPC_URL (через Alchemy)
1. Зайди на https://www.alchemy.com → зарегистрируйся (можно через Google)
2. **Create new app** → Chain: **Ethereum** → Network: **Ethereum Sepolia** → Create
3. Открой созданный app → скопируй **Endpoint URL**
   - Выглядит так: `https://eth-sepolia.g.alchemy.com/v2/abc123...`
4. Вставь в `.env` как `SEPOLIA_RPC_URL=...`

### Получить PRIVATE_KEY из MetaMask
1. В MetaMask переключись на тестовый аккаунт
2. Нажми три точки `⋮` рядом с именем аккаунта → **Account details**
3. Нажми **Show private key** → введи пароль MetaMask
4. Скопируй ключ (64 символа) → вставь в `.env` **обязательно с `0x` в начале**:
   ```
   PRIVATE_KEY=0xВАШ_КЛЮЧ_ЗДЕСЬ
   ```

> ⚠️ Никому не передавай приватный ключ. Используй только тестовый аккаунт без реальных средств.

---

## Шаг 4. Скомпилируй и протестируй (опционально)

```bash
npx hardhat compile
npx hardhat test
```

Все 14 тестов должны пройти с зелёными галочками.

---

## Шаг 5. Запусти фронтенд

> Контракты уже задеплоены на Sepolia — деплоить заново не нужно. Адреса уже прописаны в `frontend/config.js`.

```bash
npx serve frontend
```

Открой в браузере: **http://localhost:3000**

---

## Шаг 6. Тестируй

### Подключить кошелёк
1. Нажми **Connect MetaMask**
2. Выбери тестовый аккаунт → подтверди подключение
3. Вверху должен появиться зелёный бейдж **Sepolia**

> Если видишь **Wrong network** — переключи MetaMask на Sepolia и обнови страницу

### Зарегистрироваться
1. Введи **Username** и **Email** → нажми **Register**
2. MetaMask попросит подтвердить транзакцию → нажми **Confirm**
3. Через ~15 секунд появится профиль с балансом

### Купить GC
1. В блоке **Buy GC** введи количество (например `5`)
2. Автоматически посчитается стоимость: `0.005 ETH`
3. Нажми **Buy** → подтверди в MetaMask
4. Баланс GC обновится

### Продать GC
1. В блоке **Sell GC** введи количество (например `2`)
2. Посмотри сколько ETH получишь → нажми **Sell** → подтверди
3. ETH вернётся на кошелёк

> ETH для выплат берётся из средств которые накопились на контракте от покупок других пользователей. Sell работает автоматически — ничего дополнительно делать не нужно.

### Перевести GC другому пользователю
1. В блоке **Transfer GC** вставь адрес получателя (`0x...`)
2. Введи количество GC → нажми **Transfer** → подтверди

---

## Адреса контрактов (Sepolia)

```
UserProfile: 0xebE01A1e3b8e62e08Ccd7b7455a6e97427f8004F
GymCoin:     0x39da7FB1055EF30F89377AbdAEA8523291299E21
```

Посмотреть транзакции на Etherscan:
- https://sepolia.etherscan.io/address/0xebE01A1e3b8e62e08Ccd7b7455a6e97427f8004F
- https://sepolia.etherscan.io/address/0x39da7FB1055EF30F89377AbdAEA8523291299E21

---

## Частые проблемы

| Проблема | Решение |
|---|---|
| `Wrong network` | Переключи MetaMask на Sepolia |
| `Connect failed` | Обнови страницу, нажми Connect один раз и жди |
| `Insufficient funds` | Получи ETH на faucet |
| `Sell` не работает | На контракте недостаточно ETH — нужно чтобы кто-то сначала купил GC |
| Транзакция долго висит | Подожди, Sepolia иногда медленная (до 1-2 минут) |
| `User already registered` | Этот адрес уже зарегистрирован — создай новый аккаунт в MetaMask |

---

## Структура проекта

```
gym-coin/
├── contracts/
│   ├── UserProfile.sol     # хранит профили пользователей
│   └── GymCoin.sol         # ERC-20 токен с buy/sell/transfer
├── scripts/deploy.js       # скрипт деплоя
├── test/gymCoin.test.js    # тесты
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── config.js           # адреса контрактов
├── .env.example            # шаблон переменных окружения
└── hardhat.config.js
```
