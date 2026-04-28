module.exports = {
  apps: [
    {
      name: 'ngo-receipt',
      script: 'node_modules/.bin/next',
      args: 'start',
      cwd: '/home/rg/Desktop/ngo-recipt',   // ← change to your actual path
      instances: 1,                           // SQLite is single-writer; keep 1
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
