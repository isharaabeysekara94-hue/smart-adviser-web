// d:\Soheily Creations\App\Insurance agent\my-insurance-web\js\database.js
const db = new Dexie("LifeInsurancePortalDB");

db.version(1).stores({
    leads: '++id, name, phone, age, plan, timestamp'
});

db.version(2).stores({
    leads: '++id, name, phone, age, job, plan, timestamp'
});
