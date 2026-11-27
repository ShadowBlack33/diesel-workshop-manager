// ⚠️ SOLO VERSIÓN UNIVERSITARIA — crea los usuarios de prueba para el profesor.
// No usar en el proyecto real del taller.
// Ejecutar desde la raíz del proyecto Next.js:  node seed-demo.js

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const p = new PrismaClient()

const USUARIOS_DEMO = [
  { nombre: 'Gerente de Prueba',    email: 'demo.gerente@hdtaller.com',    rol: 'gerente'    },
  { nombre: 'Secretaria de Prueba', email: 'demo.secretaria@hdtaller.com', rol: 'secretaria' },
  { nombre: 'Técnico de Prueba',    email: 'demo.tecnico@hdtaller.com',    rol: 'tecnico'    },
]

async function main() {
  const passwordHash = await bcrypt.hash('Demo2026', 10)

  for (const u of USUARIOS_DEMO) {
    await p.usuario.upsert({
      where:  { email: u.email },
      update: { nombre: u.nombre, rol: u.rol, activo: true, passwordHash },
      create: { ...u, passwordHash },
    })
    console.log(`✓ ${u.rol.padEnd(10)} ${u.email}  /  Demo2026`)
  }
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => p.$disconnect())
