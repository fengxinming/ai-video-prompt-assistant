import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    const filePath = path.join(process.cwd(), 'data', 'history.json')
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))

    // 如果没有指定分类或选择全部，返回所有记录
    if (!category || category === 'all') {
      return NextResponse.json(data)
    }

    // 服务端过滤：只返回匹配的记录
    const filtered = data.filter((item: { categories?: string[] }) => {
      if (!item.categories || item.categories.length === 0) return true
      return item.categories.includes(category)
    })

    return NextResponse.json(filtered)
  } catch (error: any) {
    if (error?.code === 'ENOENT') {
      return NextResponse.json({ error: '历史记录文件不存在' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to load history' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, content, description, categories } = body

    if (!name || !content) {
      return NextResponse.json({ error: '名称和内容不能为空' }, { status: 400 })
    }

    // 生成唯一文件ID
    const fileId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const txtDir = path.join(process.cwd(), 'data', 'history')
    const txtPath = path.join(txtDir, `${fileId}.txt`)

    // 确保目录存在
    if (!fs.existsSync(txtDir)) {
      fs.mkdirSync(txtDir, { recursive: true })
    }

    // 写入内容文件
    fs.writeFileSync(txtPath, content, 'utf-8')

    // 读取并更新 history.json
    const historyPath = path.join(process.cwd(), 'data', 'history.json')
    const historyList = JSON.parse(fs.readFileSync(historyPath, 'utf-8'))

    const record: Record<string, unknown> = {
      name,
      filePath: `data/history/${fileId}.txt`,
    }

    if (description) {
      record.description = description
    }

    if (categories && categories.length > 0) {
      record.categories = categories
    }

    historyList.unshift(record)
    fs.writeFileSync(historyPath, JSON.stringify(historyList, null, 2), 'utf-8')

    return NextResponse.json({ success: true, record })
  } catch (error) {
    return NextResponse.json({ error: '保存失败' }, { status: 500 })
  }
}
