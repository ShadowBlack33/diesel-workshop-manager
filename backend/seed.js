// Crea (o actualiza) los usuarios reales del taller.
// Ejecutar desde la carpeta backend:  node seed.js
// Contraseña inicial de todos: Diesel2026 (cámbienla después)

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const p = new PrismaClient()

const USUARIOS = [
  { nombre: 'Ing. Jose David Mesa', email: 'gerente@herramientasdiesel.com', rol: 'gerente' },
  { nombre: 'Ing. Walter Mesa T.',  email: 'walter@herramientasdiesel.com',  rol: 'gerente' },
  { nombre: 'Helberth Mesa T.',     email: 'helberth@herramientasdiesel.com', rol: 'tecnico' },
]

async function main() {
  const passwordHash = await bcrypt.hash('Diesel2026', 10)

  for (const u of USUARIOS) {
    await p.usuario.upsert({
      where:  { email: u.email },
      update: { nombre: u.nombre, rol: u.rol },
      create: { ...u, passwordHash },
    })
    console.log(`✓ ${u.rol.padEnd(10)} ${u.email}`)
  }
  console.log('\nContraseña inicial: Diesel2026')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => p.$disconnect())
