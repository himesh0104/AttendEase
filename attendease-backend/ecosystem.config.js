module.exports = {
  apps: [
    {
      name: 'attendease-backend',
      script: 'server.js',
      instances: 1,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 5000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      // Logging
      log_file: './logs/combined.log',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Auto restart
      watch: false,
      max_memory_restart: '1G',
      
      // Health monitoring
      min_uptime: '10s',
      max_restarts: 10,
      
      // Graceful shutdown
      kill_timeout: 5000,
      
      // Environment specific settings
      node_args: process.env.NODE_ENV === 'production' ? '--max-old-space-size=1024' : '',
      
      // Health check
      health_check_grace_period: 3000,
      health_check_interval: 30000
    }
  ],
  
  // Deployment configuration
  deploy: {
    production: {
      user: 'deploy',
      host: 'your-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:your-username/attendease.git',
      path: '/var/www/attendease',
      'post-deploy': 'npm install && npm run db:migrate && pm2 reload ecosystem.config.js --env production'
    }
  }
}