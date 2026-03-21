import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { format } from 'date-fns'

export async function generateJobReport(job, photos, materials) {
  const doc = new jsPDF()
  const pageW = doc.internal.pageSize.getWidth()

  // Header bar
  doc.setFillColor(30, 30, 30)
  doc.rect(0, 0, pageW, 18, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('FIELDLOG', 14, 12)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text('Job Report', pageW - 14, 12, { align: 'right' })

  // Job title
  doc.setTextColor(30, 30, 30)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text(job.title, 14, 32)

  // Job meta
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 100, 100)
  const started = format(new Date(job.started_at), 'MMM d, yyyy h:mm a')
  const ended = job.ended_at ? format(new Date(job.ended_at), 'MMM d, yyyy h:mm a') : 'In progress'
  doc.text(`Started: ${started}`, 14, 40)
  doc.text(`Ended: ${ended}`, 14, 46)
  if (job.address) doc.text(`Location: ${job.address}`, 14, 52)

  let y = 62

  // Notes section
  if (job.notes) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(30, 30, 30)
    doc.text('Notes', 14, y)
    y += 6
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(60, 60, 60)
    const lines = doc.splitTextToSize(job.notes, pageW - 28)
    doc.text(lines, 14, y)
    y += lines.length * 5 + 8
  }

  // Photos section
  if (photos.length > 0) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(30, 30, 30)
    doc.text('Photos', 14, y)
    y += 8

    const beforePhotos = photos.filter(p => p.type === 'before')
    const afterPhotos = photos.filter(p => p.type === 'after')
    const otherPhotos = photos.filter(p => p.type === 'general')

    const photoGroups = [
      { label: 'Before', items: beforePhotos },
      { label: 'After', items: afterPhotos },
      { label: 'General', items: otherPhotos }
    ].filter(g => g.items.length > 0)

    for (const group of photoGroups) {
      if (y > 240) { doc.addPage(); y = 20 }
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(80, 80, 80)
      doc.text(group.label.toUpperCase(), 14, y)
      y += 5

      const imgW = (pageW - 28 - 8) / 2
      const imgH = imgW * 0.65
      let col = 0

      for (const photo of group.items) {
        if (y + imgH > 270) { doc.addPage(); y = 20; col = 0 }
        const x = col === 0 ? 14 : 14 + imgW + 8
        try {
          // Load image and add to PDF
          const imgData = await loadImageAsBase64(photo.url)
          doc.addImage(imgData, 'JPEG', x, y, imgW, imgH)
          doc.setDrawColor(220, 220, 220)
          doc.rect(x, y, imgW, imgH)
          if (photo.caption) {
            doc.setFontSize(7)
            doc.setFont('helvetica', 'normal')
            doc.setTextColor(100, 100, 100)
            doc.text(photo.caption, x + 2, y + imgH - 2)
          }
        } catch (_) {}
        col++
        if (col === 2) { y += imgH + 6; col = 0 }
      }
      if (col === 1) y += imgH + 6
      y += 4
    }
  }

  // Materials section
  if (materials.length > 0) {
    if (y > 220) { doc.addPage(); y = 20 }
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(30, 30, 30)
    doc.text('Materials & Costs', 14, y)
    y += 6

    autoTable(doc, {
      startY: y,
      head: [['Item', 'Cost']],
      body: materials.map(m => [
        m.description,
        `$${Number(m.amount).toFixed(2)}`
      ]),
      foot: [['Total', `$${materials.reduce((s, m) => s + Number(m.amount), 0).toFixed(2)}`]],
      headStyles: { fillColor: [30, 30, 30], fontSize: 9 },
      footStyles: { fillColor: [240, 240, 240], textColor: [30, 30, 30], fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      columnStyles: { 1: { halign: 'right', cellWidth: 30 } },
      margin: { left: 14, right: 14 }
    })
  }

  // Footer on each page
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(7)
    doc.setTextColor(160, 160, 160)
    doc.text(
      `Generated ${format(new Date(), 'MMM d, yyyy')} · Page ${i} of ${pageCount}`,
      pageW / 2, doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    )
  }

  const filename = `${job.title.replace(/\s+/g, '-')}-${format(new Date(job.started_at), 'yyyy-MM-dd')}.pdf`
  doc.save(filename)
}

async function loadImageAsBase64(url) {
  const response = await fetch(url)
  const blob = await response.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export function generateDailySummary(jobs) {
  const doc = new jsPDF()
  const pageW = doc.internal.pageSize.getWidth()
  const today = format(new Date(), 'MMMM d, yyyy')

  // Header
  doc.setFillColor(30, 30, 30)
  doc.rect(0, 0, pageW, 18, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('FIELDLOG', 14, 12)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text('Daily Summary', pageW - 14, 12, { align: 'right' })

  doc.setTextColor(30, 30, 30)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(today, 14, 30)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 100, 100)
  doc.text(`${jobs.length} job${jobs.length !== 1 ? 's' : ''} today`, 14, 38)

  autoTable(doc, {
    startY: 48,
    head: [['Job', 'Status', 'Started', 'Ended', 'Notes']],
    body: jobs.map(j => [
      j.title,
      j.status === 'active' ? 'In progress' : 'Done',
      format(new Date(j.started_at), 'h:mm a'),
      j.ended_at ? format(new Date(j.ended_at), 'h:mm a') : '—',
      j.notes ? j.notes.slice(0, 60) + (j.notes.length > 60 ? '...' : '') : '—'
    ]),
    headStyles: { fillColor: [30, 30, 30], fontSize: 8 },
    bodyStyles: { fontSize: 8 },
    margin: { left: 14, right: 14 }
  })

  doc.save(`daily-summary-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
}
