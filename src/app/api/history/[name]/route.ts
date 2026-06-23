import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const INDEX_PATH = path.join(process.cwd(), 'data', 'history.json')

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params
    const decodedName = decodeURIComponent(name)
    const filePath = path.join(process.cwd(), decodedName)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: '历史记录文件不存在' }, { status: 404 })
    }

    const data = fs.readFileSync(filePath, 'utf-8')
    return NextResponse.json({ content: data })
  } catch (error: any) {
    if (error?.code === 'ENOENT') {
      return NextResponse.json({ error: '历史记录文件不存在' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to load history content' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name: rawName } = await params
    const decodedName = decodeURIComponent(rawName)
    const body = await request.json()
    const { name: newName, description, content, categories } = body

    if (!fs.existsSync(INDEX_PATH)) {
      return NextResponse.json({ error: '历史记录文件不存在' }, { status: 404 })
    }

    const historyList = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'))

    // 找到对应的记录（通过 filePath 匹配，因为 name 可能重名）
    const index = historyList.findIndex(
      (item: { name: string; filePath?: string }) =>
        item.filePath === decodedName || item.name === decodedName
    )

    if (index === -1) {
      return NextResponse.json({ error: '未找到该记录' }, { status: 404 })
    }

    const item = historyList[index]
    const contentPath = path.join(process.cwd(), item.filePath)

    // 更新名称
    if (newName !== undefined) {
      item.name = newName
    }

    // 更新描述
    if (description !== undefined) {
      item.description = description
    }

    // 更新分类
    if (categories !== undefined) {
      item.categories = categories
    }

    // 更新内容文件
    if (content !== undefined) {
      if (fs.existsSync(contentPath)) {
        fs.writeFileSync(contentPath, content, 'utf-8')
      }
    }

    fs.writeFileSync(INDEX_PATH, JSON.stringify(historyList, null, 2), 'utf-8')

    return NextResponse.json({ success: true, record: item })
  } catch {
    return NextResponse.json({ error: '更新失败' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name: rawName } = await params
    const decodedName = decodeURIComponent(rawName)

    if (!fs.existsSync(INDEX_PATH)) {
      return NextResponse.json({ error: '历史记录文件不存在' }, { status: 404 })
    }

    const historyList = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'))
    const index = historyList.findIndex(
      (item: { name: string; filePath?: string }) =>
        item.filePath === decodedName || item.name === decodedName
    )

    if (index === -1) {
      return NextResponse.json({ error: '未找到该记录' }, { status: 404 })
    }

    // 删除内容文件
    const contentPath = path.join(process.cwd(), historyList[index].filePath)
    if (fs.existsSync(contentPath)) {
      fs.unlinkSync(contentPath)
    }

    historyList.splice(index, 1)
    fs.writeFileSync(INDEX_PATH, JSON.stringify(historyList, null, 2), 'utf-8')

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: '删除失败' }, { status: 500 })
  }
}
