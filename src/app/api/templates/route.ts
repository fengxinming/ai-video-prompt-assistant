import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const INDEX_PATH = path.join(process.cwd(), 'data', 'templates.json')
const CONTENT_DIR = path.join(process.cwd(), 'data', 'templates')

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    if (!fs.existsSync(INDEX_PATH)) {
      return NextResponse.json({ error: '模板库文件不存在' }, { status: 404 })
    }

    const data = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'))

    if (!category || category === 'all') {
      return NextResponse.json(data)
    }

    const filtered = data.filter((template: { categories?: string[] }) => {
      if (!template.categories || template.categories.length === 0) return true
      return template.categories.includes(category)
    })

    return NextResponse.json(filtered)
  } catch (error: any) {
    if (error?.code === 'ENOENT') {
      return NextResponse.json({ error: '模板库文件不存在' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to load templates' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, content, categories } = body

    if (!name) {
      return NextResponse.json({ error: '名称不能为空' }, { status: 400 })
    }

    // 确保目录存在
    if (!fs.existsSync(CONTENT_DIR)) {
      fs.mkdirSync(CONTENT_DIR, { recursive: true })
    }

    const safeName = name.replace(/\.txt$/, '')
    const fileName = `${safeName}.txt`
    const filePath = path.join(CONTENT_DIR, fileName)

    // 检查是否已存在
    if (fs.existsSync(INDEX_PATH)) {
      const templates = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'))
      if (templates.some((t: { name: string }) => t.name === name)) {
        return NextResponse.json({ error: '已存在同名模板' }, { status: 409 })
      }
    }

    // 写入内容文件
    fs.writeFileSync(filePath, content || '', 'utf-8')

    // 更新索引
    const templates = fs.existsSync(INDEX_PATH)
      ? JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'))
      : []

    const record: Record<string, unknown> = {
      name,
      description: description || '',
      filePath: `data/templates/${fileName}`,
    }
    if (categories && categories.length > 0) {
      record.categories = categories
    }

    templates.push(record)
    fs.writeFileSync(INDEX_PATH, JSON.stringify(templates, null, 2), 'utf-8')

    return NextResponse.json({ success: true, record })
  } catch {
    return NextResponse.json({ error: '添加失败' }, { status: 500 })
  }
}
