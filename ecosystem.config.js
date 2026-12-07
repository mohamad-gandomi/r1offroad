module.exports = {
  apps: [
    {
      name: 'r1-api',
      cwd: '/opt/r1offroad/pcc',
      script: 'node',
      args: 'dist/main.js',
      env: { NODE_ENV: 'production' },
    },
    {
      name: 'r1-admin',
      cwd: '/opt/r1offroad/pcc/frontend',
      script: 'node',
      args: 'node_modules/next/dist/bin/next start -p 4002 -H 0.0.0.0',
      env: { NODE_ENV: 'production' },
    },
    {
      name: 'r1-front',
      cwd: '/opt/r1offroad/frontend',
      script: 'node',
      args: 'node_modules/next/dist/bin/next start -p 3002 -H 127.0.0.1',
      env: { NODE_ENV: 'production' },
    },
  ],
};
