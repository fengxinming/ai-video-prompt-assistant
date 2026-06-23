import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

function getFilePath(type: string) {
  return path.join(process.cwd(), 'data', `${type}.json`)
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const filePath = getFilePath(type)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Data file not found' }, { status: 404 })
    }

    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))

    if (category && category !== 'all') {
      const filtered = data.filter((item: { categories?: string[] }) =>
        item.categories?.includes(category)
      )
      return NextResponse.json(filtered)
    }

    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params
    const body = await request.json()
    const { name, description, categories } = body

    if (!name) {
      return NextResponse.json({ error: '名称不能为空' }, { status: 400 })
    }

    const filePath = getFilePath(type)
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Data file not found' }, { status: 404 })
    }

    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))

    // 检查是否已存在同名项
    if (data.some((item: { name: string }) => item.name === name)) {
      return NextResponse.json({ error: '已存在同名项' }, { status: 409 })
    }

    const newItem = {
      name,
      description: description || '',
      categories: Array.isArray(categories) ? categories : [],
    }

    data.push(newItem)
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')

    return NextResponse.json({ success: true, item: newItem })
  } catch {
    return NextResponse.json({ error: '添加失败' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params
    const { searchParams } = new URL(request.url)
    const targetName = searchParams.get('name')

    if (!targetName) {
      return NextResponse.json({ error: '缺少 name 参数' }, { status: 400 })
    }

    const body = await request.json()
    const filePath = getFilePath(type)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Data file not found' }, { status: 404 })
    }

    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
    const index = data.findIndex((item: { name: string }) => item.name === targetName)

    if (index === -1) {
      return NextResponse.json({ error: '未找到该项' }, { status: 404 })
    }

    // 如果改名了，检查新名字是否冲突
    if (body.name && body.name !== targetName) {
      if (data.some((item: { name: string }) => item.name === body.name)) {
        return NextResponse.json({ error: '已存在同名项' }, { status: 409 })
      }
    }

    if (body.name !== undefined) data[index].name = body.name
    if (body.description !== undefined) data[index].description = body.description
    if (body.categories !== undefined) data[index].categories = body.categories

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')

    return NextResponse.json({ success: true, item: data[index] })
  } catch {
    return NextResponse.json({ error: '更新失败' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params
    const { searchParams } = new URL(request.url)
    const targetName = searchParams.get('name')

    if (!targetName) {
      return NextResponse.json({ error: '缺少 name 参数' }, { status: 400 })
    }

    const filePath = getFilePath(type)
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Data file not found' }, { status: 404 })
    }

    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
    const index = data.findIndex((item: { name: string }) => item.name === targetName)

    if (index === -1) {
      return NextResponse.json({ error: '未找到该项' }, { status: 404 })
    }

    data.splice(index, 1)
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: '删除失败' }, { status: 500 })
  }
}
