#!/usr/bin/env tsx

/**
 * FutureClass LMS Database Setup Script
 *
 * This script helps set up the initial database schema and seed data
 * for the FutureClass LMS platform.
 */

import { createClient } from '@supabase/supabase-js'
import { Database } from '../types/database'
import { readFileSync } from 'fs'
import { join } from 'path'

// Load environment variables
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:')
  console.error('   NEXT_PUBLIC_SUPABASE_URL')
  console.error('   SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

// Create Supabase client with service role key for admin operations
const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function runMigration() {
  console.log('🚀 Setting up FutureClass LMS database...')

  try {
    // Read and execute the initial schema
    const schemaPath = join(__dirname, '../supabase/migrations/001_initial_schema.sql')
    const schema = readFileSync(schemaPath, 'utf8')

    console.log('📋 Creating database schema...')

    // Split schema by semicolons and execute each statement
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))

    for (const statement of statements) {
      if (statement.trim()) {
        const { error } = await supabase.rpc('exec_sql', { sql_statement: statement })
        if (error) {
          console.error(`❌ Error executing statement: ${statement.substring(0, 50)}...`)
          console.error('Error:', error)
          throw error
        }
      }
    }

    console.log('✅ Database schema created successfully!')

    // Verify tables were created
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .in('table_name', [
        'profiles',
        'subjects',
        'classes',
        'enrollments',
        'assessments',
        'questions',
        'answer_choices',
        'student_responses',
        'assessment_attempts',
        'learning_materials',
        'checkpoint_quizzes'
      ])

    if (tablesError) {
      console.error('⚠️  Could not verify table creation:', tablesError)
    } else {
      console.log(`✅ Verified ${tables?.length || 0} tables created`)
    }

    // Check if subjects were seeded
    const { data: subjects, error: subjectsError } = await supabase
      .from('subjects')
      .select('count')
      .single()

    if (subjectsError) {
      console.error('⚠️  Could not verify subjects data:', subjectsError)
    } else {
      console.log(`✅ Seeded ${subjects?.count || 0} subjects`)
    }

    console.log('\n🎉 Database setup completed successfully!')
    console.log('\n📝 Next steps:')
    console.log('1. Update your .env.local file with actual Supabase credentials')
    console.log('2. Run the development server: npm run dev')
    console.log('3. Visit http://localhost:3000 to get started')

  } catch (error) {
    console.error('❌ Database setup failed:', error)
    process.exit(1)
  }
}

async function checkConnection() {
  console.log('🔍 Testing database connection...')

  try {
    const { data, error } = await supabase.from('subjects').select('count').single()

    if (error) {
      if (error.code === 'PGRST116') {
        console.log('✅ Database connection successful (schema not created yet)')
        return false
      }
      throw error
    }

    console.log('✅ Database connection successful (schema already exists)')
    return true
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    process.exit(1)
  }
}

async function main() {
  const command = process.argv[2]

  switch (command) {
    case 'check':
      await checkConnection()
      break
    case 'setup':
      const schemaExists = await checkConnection()
      if (schemaExists) {
        console.log('⚠️  Database schema already exists. Skipping setup.')
        console.log('   To recreate the schema, drop all tables first.')
      } else {
        await runMigration()
      }
      break
    default:
      console.log('FutureClass LMS Database Setup')
      console.log('')
      console.log('Usage:')
      console.log('  npm run db:check     Check database connection')
      console.log('  npm run db:setup     Create database schema and seed data')
      console.log('')
      console.log('Environment variables required:')
      console.log('  NEXT_PUBLIC_SUPABASE_URL')
      console.log('  SUPABASE_SERVICE_ROLE_KEY')
      break
  }
}

main().catch(console.error)