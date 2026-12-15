import {
  Document,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import type { PortfolioBundle } from '../types/portfolio';

const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 48,
    paddingHorizontal: 38,
    backgroundColor: '#FAF4F0',
    color: '#241A1D',
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    lineHeight: 1.45,
  },
  headerBanner: {
    backgroundColor: '#3B101F',
    borderRadius: 8,
    padding: 18,
    marginBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#C58B86',
  },
  headerTextWrap: {
    flex: 1,
    paddingRight: 14,
  },
  docKicker: {
    fontSize: 7.5,
    letterSpacing: 1.4,
    color: '#D9AAA2',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#FAF4F0',
    marginBottom: 4,
  },
  headline: {
    fontSize: 10,
    color: '#E8C9B8',
    marginBottom: 8,
  },
  intro: {
    fontSize: 8.8,
    color: '#FAF4F0',
    lineHeight: 1.4,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#C58B86',
    objectFit: 'cover',
  },
  monogramBox: {
    width: 64,
    height: 64,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#C58B86',
    backgroundColor: '#511B30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
    color: '#E8C9B8',
  },
  linksBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 10,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#D9AAA2',
  },
  linkItem: {
    fontSize: 8.5,
    color: '#681F3A',
    textDecoration: 'underline',
  },
  metaText: {
    fontSize: 8.5,
    color: '#511B30',
  },
  section: {
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#C58B86',
    paddingBottom: 3,
  },
  sectionTitle: {
    fontSize: 11.5,
    fontFamily: 'Helvetica-Bold',
    color: '#3B101F',
    letterSpacing: 0.4,
  },
  bodyText: {
    fontSize: 9.2,
    color: '#241A1D',
    marginBottom: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8C9B8',
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 3,
    gap: 8,
  },
  cardTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#3B101F',
    flex: 1,
  },
  cardMeta: {
    fontSize: 8.2,
    color: '#681F3A',
    fontFamily: 'Helvetica-Bold',
  },
  cardSub: {
    fontSize: 8.5,
    color: '#511B30',
    marginBottom: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: 2,
    paddingLeft: 4,
  },
  bulletDot: {
    width: 10,
    fontSize: 9,
    color: '#C58B86',
  },
  bulletText: {
    flex: 1,
    fontSize: 8.6,
    color: '#241A1D',
  },
  skillGroup: {
    marginBottom: 6,
  },
  skillCategory: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#511B30',
    marginBottom: 2,
  },
  skillList: {
    fontSize: 8.8,
    color: '#241A1D',
  },
  runningHeader: {
    position: 'absolute',
    top: 16,
    left: 38,
    right: 38,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7.5,
    color: '#681F3A',
  },
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 38,
    right: 38,
    borderTopWidth: 0.75,
    borderTopColor: '#D9AAA2',
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7.5,
    color: '#511B30',
  },
});

interface PortfolioPdfDocumentProps {
  data: PortfolioBundle;
  originUrl?: string;
}

function resolveMediaUrl(url: string, originUrl?: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (originUrl && url.startsWith('/')) {
    return `${originUrl}${url}`;
  }
  return '';
}

export function PortfolioPdfDocument({ data, originUrl }: PortfolioPdfDocumentProps) {
  const { profile, projects, skills, education, experience, certifications, settings } = data;
  const toggles = settings.pdf_sections;
  const avatarSrc = resolveMediaUrl(profile.avatar_url, originUrl);

  const skillCategories = Array.from(new Set(skills.map((s) => s.category)));

  return (
    <Document
      title={settings.pdf_title || `${profile.full_name} — Portfolio`}
      author={profile.full_name}
      subject="Software Engineering Portfolio"
    >
      <Page size="A4" style={styles.page}>
        {/* Running Header on subsequent pages */}
        <View style={styles.runningHeader} fixed>
          <Text>{settings.pdf_title || `${profile.full_name} — Portfolio`}</Text>
          <Text>{profile.headline}</Text>
        </View>

        {/* Top Identity Banner */}
        <View style={styles.headerBanner}>
          <View style={styles.headerTextWrap}>
            <Text style={styles.docKicker}>
              {settings.pdf_title || 'Software Engineer Portfolio'}
            </Text>
            <Text style={styles.name}>{profile.full_name}</Text>
            <Text style={styles.headline}>{profile.headline}</Text>
            <Text style={styles.intro}>{profile.intro}</Text>
          </View>

          {avatarSrc ? (
            <Image src={avatarSrc} style={styles.avatar} />
          ) : (
            <View style={styles.monogramBox}>
              <Text style={styles.monogramText}>SC</Text>
            </View>
          )}
        </View>

        {/* Contact & Links Bar */}
        {toggles.contact && (
          <View style={styles.linksBar}>
            {profile.email ? (
              <Link src={`mailto:${profile.email}`} style={styles.linkItem}>
                {profile.email}
              </Link>
            ) : null}
            {profile.linkedin_url ? (
              <Link src={profile.linkedin_url} style={styles.linkItem}>
                LinkedIn Profile
              </Link>
            ) : null}
            {profile.github_url ? (
              <Link src={profile.github_url} style={styles.linkItem}>
                GitHub ({profile.github_url.replace('https://github.com/', '@')})
              </Link>
            ) : null}
            {profile.location ? <Text style={styles.metaText}>{profile.location}</Text> : null}
          </View>
        )}

        {/* About Me */}
        {toggles.about && profile.about_me ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>About Me</Text>
            </View>
            {profile.about_me
              .split('\n\n')
              .filter(Boolean)
              .map((paragraph, idx) => (
                <Text key={idx} style={styles.bodyText}>
                  {paragraph}
                </Text>
              ))}
          </View>
        ) : null}

        {/* Education */}
        {toggles.education && education.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Education</Text>
            </View>
            {education.map((edu) => (
              <View key={edu.id} style={styles.card} wrap={false}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{edu.degree}</Text>
                  <Text style={styles.cardMeta}>{edu.timeframe}</Text>
                </View>
                <Text style={styles.cardSub}>
                  {edu.institution}
                  {edu.status ? ` · ${edu.status}` : ''}
                  {edu.score ? ` · ${edu.score}` : ''}
                </Text>
                {edu.details ? <Text style={styles.bodyText}>{edu.details}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Experience */}
        {toggles.experience && experience.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Internship &amp; Experience</Text>
            </View>
            {experience.map((exp) => (
              <View key={exp.id} style={styles.card} wrap={false}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>
                    {exp.organization} — {exp.role}
                  </Text>
                  <Text style={styles.cardMeta}>{exp.duration}</Text>
                </View>
                {exp.work_mode ? <Text style={styles.cardSub}>{exp.work_mode}</Text> : null}
                <Text style={styles.bodyText}>{exp.description}</Text>
                {exp.highlights.map((h, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{h}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {/* Technical Skills */}
        {toggles.skills && skills.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Technical Skills</Text>
            </View>
            <View style={styles.card}>
              {skillCategories.map((cat) => {
                const list = skills
                  .filter((s) => s.category === cat)
                  .map((s) => s.name)
                  .join(' · ');
                return (
                  <View key={cat} style={styles.skillGroup} wrap={false}>
                    <Text style={styles.skillCategory}>{cat}</Text>
                    <Text style={styles.skillList}>{list}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* Projects */}
        {toggles.projects && projects.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Engineering Projects</Text>
            </View>
            {projects.map((proj, index) => (
              <View key={proj.id} style={styles.card} wrap={false}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>
                    {String(index + 1).padStart(2, '0')}. {proj.title}
                  </Text>
                  {proj.status_label ? (
                    <Text style={styles.cardMeta}>{proj.status_label}</Text>
                  ) : null}
                </View>
                {proj.technologies.length > 0 ? (
                  <Text style={styles.cardSub}>
                    Technologies: {proj.technologies.join(' · ')}
                  </Text>
                ) : null}
                <Text style={styles.bodyText}>{proj.description}</Text>
                {proj.features.slice(0, 5).map((feat, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{feat}</Text>
                  </View>
                ))}
                {proj.github_url ? (
                  <Link src={proj.github_url} style={styles.linkItem}>
                    GitHub: {proj.github_url}
                  </Link>
                ) : null}
                {proj.live_demo_url ? (
                  <Link src={proj.live_demo_url} style={styles.linkItem}>
                    Live Demo: {proj.live_demo_url}
                  </Link>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Certifications */}
        {toggles.certifications && certifications.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Certifications &amp; Achievements</Text>
            </View>
            <View style={styles.card}>
              {certifications.map((cert) => (
                <View key={cert.id} style={styles.bulletRow} wrap={false}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>
                    {cert.title} — {cert.issuer}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Footer with Dynamic Page Numbering */}
        <View style={styles.footer} fixed>
          <Text>{profile.full_name} · Software Engineer Portfolio</Text>
          <Text
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
