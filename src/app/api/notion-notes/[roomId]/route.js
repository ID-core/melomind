import { NextResponse } from 'next/server'
import { Client } from '@notionhq/client'

// Initialize Notion client
const notion = new Client({
  auth: process.env.NOTION_TOKEN,
})

const databaseId = process.env.NOTION_DATABASE_ID

// GET - Fetch notes for a room from Notion
export async function GET(request, { params }) {
  try {
    const { roomId } = params
    
    if (!databaseId) {
      return NextResponse.json(
        { error: 'Notion database ID not configured' },
        { status: 500 }
      )
    }

    const response = await notion.databases.query({
      database_id: databaseId,
      filter: {
        property: 'Room ID',
        rich_text: {
          equals: roomId,
        },
      },
      sorts: [
        {
          property: 'Created',
          direction: 'ascending',
        },
      ],
    })

    const notes = response.results.map(page => ({
      id: page.id,
      content: page.properties.Content?.rich_text?.[0]?.text?.content || '',
      author: page.properties.Author?.rich_text?.[0]?.text?.content || 'Unknown',
      authorId: page.properties['Author ID']?.rich_text?.[0]?.text?.content || '',
      roomId: page.properties['Room ID']?.rich_text?.[0]?.text?.content || '',
      createdAt: page.properties.Created?.created_time || page.created_time,
    }))

    return NextResponse.json({ notes })
  } catch (error) {
    console.error('Error fetching notes from Notion:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notes from Notion' },
      { status: 500 }
    )
  }
}

// POST - Add a new note to Notion
export async function POST(request, { params }) {
  try {
    const { roomId } = params
    const { content, author, authorId } = await request.json()
    
    if (!content || !author) {
      return NextResponse.json(
        { error: 'Content and author are required' },
        { status: 400 }
      )
    }

    if (!databaseId) {
      return NextResponse.json(
        { error: 'Notion database ID not configured' },
        { status: 500 }
      )
    }

    const response = await notion.pages.create({
      parent: { database_id: databaseId },
      properties: {
        'Room ID': {
          rich_text: [
            {
              text: {
                content: roomId,
              },
            },
          ],
        },
        'Content': {
          rich_text: [
            {
              text: {
                content: content,
              },
            },
          ],
        },
        'Author': {
          rich_text: [
            {
              text: {
                content: author,
              },
            },
          ],
        },
        'Author ID': {
          rich_text: [
            {
              text: {
                content: authorId.toString(),
              },
            },
          ],
        },
      },
    })

    const note = {
      id: response.id,
      content,
      author,
      authorId,
      roomId,
      createdAt: response.created_time,
    }

    return NextResponse.json({ note })
  } catch (error) {
    console.error('Error adding note to Notion:', error)
    return NextResponse.json(
      { error: 'Failed to add note to Notion' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a note from Notion (admin only)
export async function DELETE(request) {
  try {
    const url = new URL(request.url)
    const noteId = url.searchParams.get('noteId')
    const isAdmin = url.searchParams.get('isAdmin') === 'true'
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Only admins can delete notes' },
        { status: 403 }
      )
    }
    
    if (!noteId) {
      return NextResponse.json(
        { error: 'Note ID is required' },
        { status: 400 }
      )
    }

    // Archive the page in Notion (Notion doesn't support permanent deletion via API)
    await notion.pages.update({
      page_id: noteId,
      archived: true,
    })
    
    return NextResponse.json({ message: 'Note archived successfully' })
  } catch (error) {
    console.error('Error archiving note in Notion:', error)
    return NextResponse.json(
      { error: 'Failed to archive note in Notion' },
      { status: 500 }
    )
  }
}
