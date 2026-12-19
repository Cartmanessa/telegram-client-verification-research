# Практический PoC (Telethon) — статус: не завершён

Кастомный клиент был собран на Telethon 1.46.0 и Python 3.15. В коде были заданы параметры тестового iPhone 8, iOS 16.7.16, версия приложения 13.5. В попытке использовался известный пресет официального клиента. Значение api_hash не включено в материалы для публикации.

## Что должно было проверяться

После входа планировалось получить account.getAuthorizations и сопоставить запись в Settings → Active Sessions с записью официального клиента. Сравниваемые поля включают official_app, device_model, platform, system_version и app_version.

## Почему не завершён

Первый вариант завершился локальным TypeError из-за аргумента lang_pack. В приложенном скрипте этот аргумент удалён. Следующая попытка дошла до запроса облачного пароля и получила

```
FloodWaitError: A wait of 3600 seconds is required
(caused by GetPasswordRequest)
```

Позднее ошибка возникала при подключении

```
FloodWaitError: A wait of 3600 seconds is required
(caused by InvokeWithLayerRequest(InitConnectionRequest(GetConfigRequest)))
```

Журнал подтверждает этапы попытки. Он не раскрывает причину ограничения и не содержит результата сравнения сессий. Выдержки находятся в [evidence/poc-errors.txt](../evidence/poc-errors.txt).

## План завершения

1. Получить собственный api_id по [инструкции Telegram](https://core.telegram.org/api/obtaining_api_id). Ошибка формы сохранена в [api-id-form-error.png](../evidence/api-id-form-error.png). Мне телеграмм не дал доступ к API, представленно в скриншотах.
2. После окончания указанного сервером срока выполнить обычный тестовый вход с собственными реквизитами, учитывая запрос 2FA.
3. Получить account.getAuthorizations и сравнить поля сессии. Зафиксировать результат без телефонов, кодов, токенов и файлов сессий.

## Запуск
```
source ~/telegram_poc_venv/bin/activate
python3 ~/poc_official.py
```
