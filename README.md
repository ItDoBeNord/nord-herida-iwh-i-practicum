# Plant register

Plant list — [Open in HubSpot](https://app.hubspot.com/contacts/52474842/objects/2-75101460/views/all/list)

This Express app reads a HubSpot custom object and creates records from a Pug form. The three text fields are Name, Species and Light requirements. The Plant schema allows associations with contacts.

## Run locally

1. Create a new HubSpot developer test account. In that account create **Nord’s Practicum Private App**. Enable read and write for each of `crm.schemas.custom`, `crm.objects.custom` and `crm.objects.contacts`.
2. Use Node 24. Run `npm ci` and `npm test`. The test uses simulated HubSpot responses.
3. In PowerShell run `Copy-Item .env.example .env` once. Edit the local .env file to set HUBSPOT_TOKEN and the numeric ACCOUNT_ID of the test account. Leave OBJECT_ID blank. Never commit .env.
4. Run `npm run setup` only against the test account. It checks the account ID, creates or reuses practicum_plant, adds missing sample plants by name, saves OBJECT_ID locally and updates this README. Verify the resulting link and Contacts association in HubSpot.
5. Run `npm start` and open http://127.0.0.1:3000. Choose **Add to this table**, enter a fourth plant and save. Verify that it appears both in the table and in HubSpot.
