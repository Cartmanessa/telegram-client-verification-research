from telethon import TelegramClient, functions

API_ID = 10840
API_HASH = "33c45224029d59cb3ad0c16134215aeb"  # официальный iOS api_hash - не срабоооотало( (opentele)

client = TelegramClient(
    "poc_ios_official",
    API_ID,
    API_HASH,
    device_model="iPhone 8",
    system_version="16.7.16",
    app_version="13.5",
    lang_code="en",
    system_lang_code="en-US",
)

async def main():
    await client.connect()
    res = await client(functions.account.GetAuthorizationsRequest())
    for auth in res.authorizations:
        print(
            "hash:", auth.hash,
            "| official_app:", auth.official_app,
            "| device:", auth.device_model,
            "| platform:", auth.platform,
            "| system:", auth.system_version,
            "| api_id:", auth.api_id,
            "| app_name:", auth.app_name,
            "| app_version:", auth.app_version,
        )

with client:
    client.loop.run_until_complete(main())
