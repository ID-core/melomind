import { NextResponse } from 'next/server'
import { Client } from '@notionhq/client'

// Initialize Notion client
const notion = new Client({
  auth: process.env.NOTION_TOKEN,
})

const databaseId = process.env.NOTION_DATABASE_ID

// GET - Fetch all notes for admin from Notion
export async function GET() {
  try {
    if (!databaseId) {
      return NextResponse.json(
        { error: 'Notion database ID not configured' },
        { status: 500 }
      )
    }

    const response = await notion.databases.query({
      database_id: databaseId,
      filter: {
        property: 'Archived',
        checkbox: {
          equals: false,
        },
      },
      sorts: [
        {
          property: 'Created',
          direction: 'descending',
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
    console.error('Error fetching admin notes from Notion:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notes from Notion' },
      { status: 500 }
    )
  }
}
