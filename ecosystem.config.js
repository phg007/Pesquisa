module.exports = {
  apps: [{
    name: 'pesquisa',
    script: 'node_modules\\next\\dist\\bin\\next',
    args: 'start -p 8080',
    cwd: 'C:\\Users\\Adm_desenvMM\\Pesquisa',
    interpreter: 'node',
    // Data e hora em cada linha dos logs do PM2, inclusive nos erros.
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
}