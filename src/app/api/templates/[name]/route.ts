import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const INDEX_PATH = path.join(process.cwd(), 'data', 'templates.json')
const CONTENT_DIR = path.join(process.cwd(), 'data', 'templates')

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params
    const decodedName = decodeURIComponent(name)
    const filePath = path.join(CONTENT_DIR, decodedName)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: '模板文件不存在' }, { status: 404 })
    }

    const data = fs.readFileSync(filePath, 'utf-8')
    return NextResponse.json({ content: data })
  } catch (error: any) {
    if (error?.code === 'ENOENT') {
      return NextResponse.json({ error: '模板文件不存在' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to load template content' }, { status: 500 })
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
      return NextResponse.json({ error: '模板库不存在' }, { status: 404 })
    }

    const templates = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'))
    const index = templates.findIndex((t: { name: string }) => t.name === decodedName)

    if (index === -1) {
      // 也尝试匹配不含 .txt 后缀的 name
      const cleanName = decodedName.replace(/\.txt$/, '')
      const altIndex = templates.findIndex((t: { name: string }) => t.name === cleanName)
      if (altIndex === -1) {
        return NextResponse.json({ error: '未找到该模板' }, { status: 404 })
      }
      // 使用 alt 逻辑
      const oldFilePath = path.join(CONTENT_DIR, decodedName)

      if (newName !== undefined && newName !== cleanName) {
        const newFileName = `${newName.replace(/\.txt$/, '')}.txt`
        const newFilePath = path.join(CONTENT_DIR, newFileName)
        if (fs.existsSync(oldFilePath)) {
          fs.renameSync(oldFilePath, newFilePath)
        }
        templates[altIndex].name = newName
        templates[altIndex].filePath = `data/templates/${newFileName}`
      }

      if (description !== undefined) templates[altIndex].description = description
      if (categories !== undefined) templates[altIndex].categories = categories

      if (content !== undefined) {
        const currentFilePath = path.join(CONTENT_DIR,
          templates[altIndex].filePath.replace('data/templates/', '')
        )
        if (!fs.existsSync(path.dirname(currentFilePath))) {
          fs.mkdirSync(path.dirname(currentFilePath), { recursive: true })
        }
        fs.writeFileSync(currentFilePath, content, 'utf-8')
      }

      fs.writeFileSync(INDEX_PATH, JSON.stringify(templates, null, 2), 'utf-8')
      return NextResponse.json({ success: true, record: templates[altIndex] })
    }

    const oldFilePath = templates[index].filePath
      ? path.join(process.cwd(), templates[index].filePath)
      : null

    if (newName !== undefined && newName !== decodedName) {
      const newFileName = `${newName.replace(/\.txt$/, '')}.txt`
      const newFilePath = path.join(CONTENT_DIR, newFileName)
      if (oldFilePath && fs.existsSync(oldFilePath)) {
        fs.renameSync(oldFilePath, newFilePath)
      }
      templates[index].name = newName
      templates[index].filePath = `data/templates/${newFileName}`
    }

    if (description !== undefined) templates[index].description = description
    if (categories !== undefined) templates[index].categories = categories

    if (content !== undefined) {
      const currentFilePath = path.join(process.cwd(), templates[index].filePath)
      fs.writeFileSync(currentFilePath, content, 'utf-8')
    }

    fs.writeFileSync(INDEX_PATH, JSON.stringify(templates, null, 2), 'utf-8')

    return NextResponse.json({ success: true, record: templates[index] })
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
      return NextResponse.json({ error: '模板库不存在' }, { status: 404 })
    }

    const templates = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'))
    const index = templates.findIndex(
      (t: { name: string; filePath?: string }) =>
        t.name === decodedName || t.filePath?.endsWith(`/${decodedName}`)
    )

    if (index === -1) {
      return NextResponse.json({ error: '未找到该模板' }, { status: 404 })
    }

    // 删除内容文件
    const filePath = templates[index].filePath
      ? path.join(process.cwd(), templates[index].filePath)
      : null
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }

    templates.splice(index, 1)
    fs.writeFileSync(INDEX_PATH, JSON.stringify(templates, null, 2), 'utf-8')

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: '删除失败' }, { status: 500 })
  }
}
