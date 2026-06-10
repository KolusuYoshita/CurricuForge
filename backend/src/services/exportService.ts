import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { Response } from 'express';
import { ICurriculum } from '../models/Curriculum';

const PRIMARY = '#4f46e5';
const LIGHT = '#eef2ff';
const GRAY = '#6b7280';
const DARK = '#111827';
const PAGE_WIDTH = 595.28; // A4
const MARGIN = 50;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

export const generatePDF = (curriculum: ICurriculum, res: Response): void => {
  const doc = new PDFDocument({ margin: MARGIN, size: 'A4', bufferPages: true, autoFirstPage: true });
  const data = curriculum.curriculumData as any;
  const PAGE_HEIGHT = 841.89;
  const BOTTOM_LIMIT = PAGE_HEIGHT - MARGIN - 20;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${curriculum.courseName.replace(/\s+/g, '_')}_curriculum.pdf"`);
  doc.pipe(res);

  // ── helpers ──────────────────────────────────────────────
  const hex2rgb = (hex: string) => ({
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  });

  const setColor = (hex: string) => {
    const { r, g, b } = hex2rgb(hex);
    doc.fillColor([r, g, b] as any);
  };

  const checkPageBreak = (neededSpace = 40) => {
    if (doc.y + neededSpace > BOTTOM_LIMIT) doc.addPage();
  };

  const sectionTitle = (title: string) => {
    checkPageBreak(34);
    const y = doc.y + 6;
    const { r, g, b } = hex2rgb(PRIMARY);
    doc.rect(MARGIN, y, CONTENT_WIDTH, 22).fill([r, g, b] as any);
    doc.fillColor('white').font('Helvetica-Bold').fontSize(11)
      .text(title, MARGIN + 8, y + 6, { width: CONTENT_WIDTH - 16, lineBreak: false });
    doc.fillColor(DARK).font('Helvetica').fontSize(10);
    doc.y = y + 28;
  };

  const subHeading = (text: string) => {
    checkPageBreak(20);
    doc.moveDown(0.25);
    setColor(PRIMARY);
    doc.font('Helvetica-Bold').fontSize(9.5).text(text);
    setColor(DARK);
    doc.font('Helvetica').fontSize(9.5);
  };

  const bullet = (text: string) => {
    checkPageBreak(13);
    setColor(DARK);
    doc.font('Helvetica').fontSize(9)
      .text(`• ${text}`, { indent: 12, lineGap: 1 });
  };

  const bodyText = (text: string) => {
    checkPageBreak(13);
    setColor(GRAY);
    doc.font('Helvetica').fontSize(9).text(text, { lineGap: 1.5 });
    setColor(DARK);
  };

  const infoRow = (label: string, value: string) => {
    checkPageBreak(13);
    doc.font('Helvetica-Bold').fontSize(9).fillColor(GRAY).text(`${label}: `, { continued: true });
    doc.font('Helvetica').fillColor(DARK).text(value);
  };

  // ── COVER HEADER ─────────────────────────────────────────
  const { r: pr, g: pg, b: pb } = hex2rgb(PRIMARY);
  doc.rect(0, 0, PAGE_WIDTH, 78).fill([pr, pg, pb] as any);
  doc.fillColor('white').font('Helvetica-Bold').fontSize(22).text('CurricuForge', MARGIN, 18);
  doc.font('Helvetica').fontSize(10).text('AI-Powered Curriculum Design Platform', MARGIN, 46);

  doc.y = 90;
  doc.fillColor(DARK);

  // ── COURSE TITLE BLOCK ───────────────────────────────────
  const { r: lr, g: lg, b: lb } = hex2rgb(LIGHT);
  const titleBlockY = doc.y;
  // measure title height first to size the rect correctly
  const titleLines = Math.ceil(doc.widthOfString(curriculum.courseName) / (CONTENT_WIDTH - 20)) || 1;
  const titleBlockH = 16 + titleLines * 18 + 16;
  doc.rect(MARGIN, titleBlockY, CONTENT_WIDTH, titleBlockH).fill([lr, lg, lb] as any);
  setColor(PRIMARY);
  doc.font('Helvetica-Bold').fontSize(14)
    .text(curriculum.courseName, MARGIN + 10, titleBlockY + 10, { width: CONTENT_WIDTH - 20 });
  setColor(GRAY);
  doc.font('Helvetica').fontSize(8.5)
    .text(
      `${curriculum.domain}  •  ${curriculum.skillLevel}  •  ${curriculum.duration}  •  ${curriculum.weeklyHours}h/week  •  ${curriculum.numberOfSemesters} semester(s)`,
      MARGIN + 10, doc.y + 2, { width: CONTENT_WIDTH - 20 }
    );
  doc.y = titleBlockY + titleBlockH + 10;
  setColor(DARK);

  // ── COURSE OVERVIEW ──────────────────────────────────────
  if (data.courseOverview) {
    sectionTitle('Course Overview');
    if (data.courseOverview.description) bodyText(data.courseOverview.description);

    const credits = data.courseOverview.totalCredits;
    const hours = data.courseOverview.totalHours;
    if (credits || hours) {
      doc.moveDown(0.3);
      if (credits) infoRow('Total Credits', String(credits));
      if (hours) infoRow('Total Hours', String(hours));
    }
    if (data.courseOverview.objectives?.length) {
      subHeading('Objectives');
      data.courseOverview.objectives.forEach(bullet);
    }
    if (data.courseOverview.prerequisites?.length) {
      subHeading('Prerequisites');
      data.courseOverview.prerequisites.forEach(bullet);
    }
  }

  // ── SEMESTERS ────────────────────────────────────────────
  if (data.semesters?.length) {
    data.semesters.forEach((sem: any) => {
      sectionTitle(`Semester ${sem.semester}: ${sem.title || ''}`);
      if (sem.coreTopics?.length) {
        subHeading('Core Topics');
        sem.coreTopics.forEach(bullet);
      }
      if (sem.assessments?.length) {
        subHeading('Assessments');
        sem.assessments.forEach(bullet);
      }
      if (sem.weeks?.length) {
        subHeading('Weekly Schedule');
        sem.weeks.forEach((w: any) => {
          checkPageBreak(16);
          setColor(DARK);
          doc.font('Helvetica-Bold').fontSize(9)
            .text(`Week ${w.week}: ${w.topic}`);
          if (w.description) {
            setColor(GRAY);
            doc.font('Helvetica').fontSize(8.5).text(w.description, { indent: 12, lineGap: 1 });
            setColor(DARK);
          }
          doc.font('Helvetica');
          w.subtopics?.forEach((st: string) => bullet(st));
          w.activities?.forEach((act: string) => bullet(`Activity: ${act}`));
        });
      }
    });
  }

  // ── LEARNING OUTCOMES ─────────────────────────────────────
  if (data.learningOutcomes) {
    sectionTitle("Learning Outcomes (Bloom's Taxonomy)");
    ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'].forEach((level) => {
      const items = data.learningOutcomes[level];
      if (items?.length) {
        subHeading(level.charAt(0).toUpperCase() + level.slice(1));
        items.forEach(bullet);
      }
    });
  }

  // ── ASSESSMENT STRATEGY ──────────────────────────────────
  if (data.assessmentStrategy) {
    sectionTitle('Assessment Strategy');
    if (data.assessmentStrategy.gradingBreakdown) {
      subHeading('Grading Breakdown');
      Object.entries(data.assessmentStrategy.gradingBreakdown).forEach(([k, v]) =>
        infoRow(k.charAt(0).toUpperCase() + k.slice(1), `${v}%`)
      );
    }
    if (data.assessmentStrategy.formative?.length) {
      subHeading('Formative Assessments');
      data.assessmentStrategy.formative.forEach((a: any) => bullet(`${a.title} — ${a.description} (${a.weight}%)`));
    }
    if (data.assessmentStrategy.summative?.length) {
      subHeading('Summative Assessments');
      data.assessmentStrategy.summative.forEach((a: any) => bullet(`${a.title} — ${a.description} (${a.weight}%)${a.duration ? ` [${a.duration}]` : ''}`));
    }
  }

  // ── PROJECTS ─────────────────────────────────────────────
  if (data.projects) {
    sectionTitle('Projects');
    ['mini', 'major', 'capstone'].forEach((type) => {
      const list = data.projects[type];
      if (list?.length) {
        subHeading(`${type.charAt(0).toUpperCase() + type.slice(1)} Projects`);
        list.forEach((p: any) => {
          checkPageBreak(28);
          setColor(DARK);
          doc.font('Helvetica-Bold').fontSize(9.5).text(`${p.title}  [${p.difficulty}]  •  ${p.duration}`);
          doc.font('Helvetica');
          bodyText(p.description || '');
          if (p.tools?.length) infoRow('Tools', p.tools.join(', '));
          if (p.deliverables?.length) infoRow('Deliverables', p.deliverables.join(', '));
          doc.moveDown(0.2);
        });
      }
    });
  }

  // ── INDUSTRY MAPPING ──────────────────────────────────────
  if (data.industryMapping) {
    sectionTitle('Industry Alignment');
    if (data.industryMapping.roles?.length) {
      subHeading('Career Roles');
      data.industryMapping.roles.forEach((r: any) =>
        bullet(`${r.title}  —  ${r.relevanceScore}% match`)
      );
    }
    if (data.industryMapping.industryTrends?.length) {
      subHeading('Industry Trends');
      data.industryMapping.industryTrends.forEach(bullet);
    }
    if (data.industryMapping.salaryInsights?.length) {
      subHeading('Salary Insights');
      data.industryMapping.salaryInsights.forEach((s: any) =>
        bullet(`${s.role}: Entry ${s.entryLevel} | Mid ${s.midLevel} | Senior ${s.seniorLevel} (${s.currency})`)
      );
    }
  }

  // ── CAREER PATHS ─────────────────────────────────────────
  if (data.careerPaths?.length) {
    sectionTitle('Career Paths');
    data.careerPaths.forEach((cp: any) => {
      checkPageBreak(28);
      setColor(DARK);
      doc.font('Helvetica-Bold').fontSize(9.5).text(`${cp.role}  (${cp.timeframe})`);
      doc.font('Helvetica');
      bodyText(cp.description || '');
      if (cp.progression?.length) infoRow('Progression', cp.progression.join(' → '));
      doc.moveDown(0.2);
    });
  }

  // ── PAGE NUMBERS ─────────────────────────────────────────
  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    doc.font('Helvetica').fontSize(7.5).fillColor('#9ca3af')
      .text(
        `Generated by CurricuForge  •  ${new Date().toLocaleDateString()}  •  Page ${i + 1} of ${totalPages}`,
        MARGIN, PAGE_HEIGHT - 22,
        { width: CONTENT_WIDTH, align: 'center', lineBreak: false }
      );
  }

  doc.end();
};

export const generateDOCX = async (curriculum: ICurriculum): Promise<Buffer> => {
  const data = curriculum.curriculumData as any;

  const makeHeading = (text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel]) =>
    new Paragraph({ text, heading: level, spacing: { before: 200, after: 100 } });

  const makeBullet = (text: string) =>
    new Paragraph({ text: `• ${text}`, indent: { left: 400 }, spacing: { after: 80 } });

  const makeText = (text: string, bold = false) =>
    new Paragraph({
      children: [new TextRun({ text, bold, size: 22 })],
      spacing: { after: 80 },
    });

  const sections: Paragraph[] = [
    makeHeading('CurricuForge – Curriculum Document', HeadingLevel.TITLE),
    makeHeading(curriculum.courseName, HeadingLevel.HEADING_1),
    makeText(`Domain: ${curriculum.domain} | Level: ${curriculum.skillLevel} | Duration: ${curriculum.duration}`),
    makeText(`Target Audience: ${curriculum.targetAudience} | Industry Focus: ${curriculum.industryFocus}`),
  ];

  if (data.courseOverview) {
    sections.push(makeHeading('Course Overview', HeadingLevel.HEADING_1));
    sections.push(makeText(data.courseOverview.description || ''));
    if (data.courseOverview.objectives?.length) {
      sections.push(makeHeading('Objectives', HeadingLevel.HEADING_2));
      data.courseOverview.objectives.forEach((o: string) => sections.push(makeBullet(o)));
    }
    if (data.courseOverview.prerequisites?.length) {
      sections.push(makeHeading('Prerequisites', HeadingLevel.HEADING_2));
      data.courseOverview.prerequisites.forEach((p: string) => sections.push(makeBullet(p)));
    }
  }

  if (data.semesters?.length) {
    sections.push(makeHeading('Curriculum Structure', HeadingLevel.HEADING_1));
    data.semesters.forEach((sem: any) => {
      sections.push(makeHeading(`Semester ${sem.semester}: ${sem.title}`, HeadingLevel.HEADING_2));
      if (sem.coreTopics?.length) {
        sections.push(makeHeading('Core Topics', HeadingLevel.HEADING_3));
        sem.coreTopics.forEach((t: string) => sections.push(makeBullet(t)));
      }
      if (sem.weeks?.length) {
        sections.push(makeHeading('Weekly Schedule', HeadingLevel.HEADING_3));
        sem.weeks.forEach((w: any) => {
          sections.push(makeText(`Week ${w.week}: ${w.topic}`, true));
          w.subtopics?.forEach((s: string) => sections.push(makeBullet(s)));
        });
      }
    });
  }

  if (data.learningOutcomes) {
    sections.push(makeHeading("Learning Outcomes (Bloom's Taxonomy)", HeadingLevel.HEADING_1));
    ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'].forEach((level) => {
      if (data.learningOutcomes[level]?.length) {
        sections.push(makeHeading(level.charAt(0).toUpperCase() + level.slice(1), HeadingLevel.HEADING_2));
        data.learningOutcomes[level].forEach((o: string) => sections.push(makeBullet(o)));
      }
    });
  }

  if (data.projects) {
    sections.push(makeHeading('Projects', HeadingLevel.HEADING_1));
    ['mini', 'major', 'capstone'].forEach((type) => {
      if (data.projects[type]?.length) {
        sections.push(makeHeading(`${type.charAt(0).toUpperCase() + type.slice(1)} Projects`, HeadingLevel.HEADING_2));
        data.projects[type].forEach((p: any) => {
          sections.push(makeText(`${p.title} (${p.difficulty})`, true));
          sections.push(makeText(p.description));
          if (p.tools?.length) sections.push(makeText(`Tools: ${p.tools.join(', ')}`));
        });
      }
    });
  }

  if (data.careerPaths?.length) {
    sections.push(makeHeading('Career Paths', HeadingLevel.HEADING_1));
    data.careerPaths.forEach((cp: any) => {
      sections.push(makeText(`${cp.role} (${cp.timeframe})`, true));
      sections.push(makeText(cp.description));
    });
  }

  sections.push(makeText(`Generated by CurricuForge on ${new Date().toLocaleDateString()}`));

  const doc = new Document({
    sections: [{ properties: {}, children: sections }],
    creator: 'CurricuForge',
    title: curriculum.courseName,
    description: 'AI-Generated Curriculum Document',
  });

  return Packer.toBuffer(doc);
};
