import { getPayload } from 'payload'
import config from '../payload.config'

async function seedIguroo() {
  const payload = await getPayload({ config })
  
  // Find the exact document we injected last time
  const existing = await payload.find({
    collection: 'caseStudies',
    where: { slug: { equals: 'digital-marketing-iguroo' } },
    limit: 1,
  })

  if (!existing.docs.length) {
    console.log('No case study found. Creating a new one instead of overwriting...')
    await payload.create({
      collection: 'caseStudies',
      data: {
        title: 'Empowering iGuroo with Comprehensive Digital Solutions',
        slug: 'digital-marketing-iguroo',
        industry: 'Ed-Tech',
        outcome: 'iGuroo approached us seeking a holistic approach to its digital presence.',
        excerpt: 'iGuroo is empowering students with learning and career guidance through a digital platform. Discover how Info Services fuels their EdTech success.',
        client: 'iGuroo is a dynamic e-learning platform that revolutionizes education through innovative digital solutions.',
        
        // Card 1: Executive Summary
        background: 'iGuroo is a dynamic e-learning platform that revolutionizes education through innovative digital solutions. Their vision is to provide accessible, engaging, and personalized learning experiences to students. With a commitment to excellence, iGuroo seeks to leverage technology to enhance educational outcomes and empower educators and learners.',
        
        // Card 2: 
        challenge: 'iGuroo approached us seeking a holistic approach to its digital presence. They required expertise in mobile app development, website development in WordPress, UX/UI design enhancements, and strategic digital marketing to amplify their reach and impact. Our company stood out due to our proven track record of delivering high-quality, integrated solutions tailored to clients\' unique needs. Our team\'s diverse skill set, dedication to innovation, and commitment to client success positioned us as the ideal partner for iGuroo\'s digital transformation journey.',
        
        // Card 3:
        strategy: 'Mobile App Development: Leveraged cutting-edge technologies such as React Native to create a seamless, user-friendly mobile app for iGuroo, ensuring optimal performance across iOS and Android platforms. Website Development in WordPress: Developed a visually appealing, responsive WordPress website for iGuroo, leveraging custom themes and plugins to enhance functionality and user experience. UX/UI Design Enhancements: Conducted comprehensive UX/UI audits and implemented strategic enhancements to optimize the user journey, streamline navigation, and elevate the overall aesthetic appeal of iGuroo\'s digital platforms. Digital Marketing: We began to execute targeted digital marketing campaigns across various channels, including social media, search engine optimization (SEO), and email marketing, to increase brand visibility, drive website traffic, and generate leads for iGuroo.',
        
        // Card 4:
        solutionOverview: 'UX & UI Enhancements: Collaborated with iGuroo\'s team to conduct user research and gather feedback, informing iterative design enhancements to maximize usability, accessibility, and engagement across web and mobile platforms. WordPress Development: Worked closely with iGuroo\'s stakeholders to understand their requirements and preferences, customizing WordPress themes and functionalities to align with their branding guidelines and business objectives. Branding Materials: Designed cohesive branding materials, including logos, color palettes, typography guidelines, and visual assets, to ensure consistency and brand recognition across all digital touchpoints. Enhanced User Experience: By implementing UX/UI enhancements, we significantly improved user satisfaction and retention rates, fostering a more intuitive and enjoyable learning experience for iGuroo\'s students and educators.1 Increased Engagement: Our strategic digital marketing initiatives, combined with the seamless integration of mobile and web platforms, resulted in a notable increase in user engagement metrics, including page views, session duration, and conversion rates. Scalability & Flexibility: Leveraging scalable technologies and agile development methodologies, we ensured that iGuroo\'s digital ecosystem remains adaptable to evolving needs and growth opportunities, providing a solid foundation for future expansion and innovation.',
        
        testimonial: {
          quote: 'iGuroo approached us seeking a holistic approach to its digital presence. They required expertise in mobile app development, website development in WordPress, UX/UI design enhancements, and strategic digital marketing to amplify their reach and impact. Our company stood out due to our proven track record of delivering high-quality, integrated solutions tailored to clients\' unique needs. Our team\'s diverse skill set, dedication to innovation, and commitment to client success positioned us as the ideal partner for iGuroo\'s digital transformation journey.',
          author: null,
          role: null
        },
        
        resiliency: null,
        results: [],
        awsServices: [],
        legacyHtmlPath: null 
      }
    })
    console.log('Successfully created EXACT iGuroo Case Study! Go to /case-studies/digital-marketing-iguroo')
    process.exit(0)
  }

  const targetId = existing.docs[0].id

  console.log(`Overwriting Case Study ID ${targetId} with final exact text...`)

  await payload.update({
    collection: 'caseStudies',
    id: targetId,
    data: {
      title: 'Empowering iGuroo with Comprehensive Digital Solutions',
      slug: 'digital-marketing-iguroo',
      industry: 'Ed-Tech',
      outcome: 'iGuroo approached us seeking a holistic approach to its digital presence.',
      excerpt: 'iGuroo is empowering students with learning and career guidance through a digital platform. Discover how Info Services fuels their EdTech success.',
      client: 'iGuroo is a dynamic e-learning platform that revolutionizes education through innovative digital solutions.',
      
      // Card 1: Executive Summary
      background: 'iGuroo is a dynamic e-learning platform that revolutionizes education through innovative digital solutions. Their vision is to provide accessible, engaging, and personalized learning experiences to students. With a commitment to excellence, iGuroo seeks to leverage technology to enhance educational outcomes and empower educators and learners.',
      
      // Card 2: 
      challenge: 'iGuroo approached us seeking a holistic approach to its digital presence. They required expertise in mobile app development, website development in WordPress, UX/UI design enhancements, and strategic digital marketing to amplify their reach and impact. Our company stood out due to our proven track record of delivering high-quality, integrated solutions tailored to clients\' unique needs. Our team\'s diverse skill set, dedication to innovation, and commitment to client success positioned us as the ideal partner for iGuroo\'s digital transformation journey.',
      
      // Card 3:
      strategy: 'Mobile App Development: Leveraged cutting-edge technologies such as React Native to create a seamless, user-friendly mobile app for iGuroo, ensuring optimal performance across iOS and Android platforms. Website Development in WordPress: Developed a visually appealing, responsive WordPress website for iGuroo, leveraging custom themes and plugins to enhance functionality and user experience. UX/UI Design Enhancements: Conducted comprehensive UX/UI audits and implemented strategic enhancements to optimize the user journey, streamline navigation, and elevate the overall aesthetic appeal of iGuroo\'s digital platforms. Digital Marketing: We began to execute targeted digital marketing campaigns across various channels, including social media, search engine optimization (SEO), and email marketing, to increase brand visibility, drive website traffic, and generate leads for iGuroo.',
      
      // Card 4:
      solutionOverview: 'UX & UI Enhancements: Collaborated with iGuroo\'s team to conduct user research and gather feedback, informing iterative design enhancements to maximize usability, accessibility, and engagement across web and mobile platforms. WordPress Development: Worked closely with iGuroo\'s stakeholders to understand their requirements and preferences, customizing WordPress themes and functionalities to align with their branding guidelines and business objectives. Branding Materials: Designed cohesive branding materials, including logos, color palettes, typography guidelines, and visual assets, to ensure consistency and brand recognition across all digital touchpoints. Enhanced User Experience: By implementing UX/UI enhancements, we significantly improved user satisfaction and retention rates, fostering a more intuitive and enjoyable learning experience for iGuroo\'s students and educators.1 Increased Engagement: Our strategic digital marketing initiatives, combined with the seamless integration of mobile and web platforms, resulted in a notable increase in user engagement metrics, including page views, session duration, and conversion rates. Scalability & Flexibility: Leveraging scalable technologies and agile development methodologies, we ensured that iGuroo\'s digital ecosystem remains adaptable to evolving needs and growth opportunities, providing a solid foundation for future expansion and innovation.',
      
      testimonial: {
        quote: 'iGuroo approached us seeking a holistic approach to its digital presence. They required expertise in mobile app development, website development in WordPress, UX/UI design enhancements, and strategic digital marketing to amplify their reach and impact. Our company stood out due to our proven track record of delivering high-quality, integrated solutions tailored to clients\' unique needs. Our team\'s diverse skill set, dedication to innovation, and commitment to client success positioned us as the ideal partner for iGuroo\'s digital transformation journey.',
        author: null,
        role: null
      },
      
      resiliency: null,
      results: [],
      awsServices: [],
      legacyHtmlPath: null 
    }
  })

  console.log('Successfully seeded EXACT iGuroo Case Study! Go to /case-studies/digital-marketing-iguroo')
  process.exit(0)
}

seedIguroo().catch(console.error)
