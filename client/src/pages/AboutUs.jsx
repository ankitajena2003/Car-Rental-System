import React, { useEffect } from "react";
import Layout from "../components/Layout";
import { motion } from "framer-motion";
import { 
  FaLinkedin, 
  FaGithub, 
  FaCarSide, 
  FaUsers, 
  FaAward, 
  FaGlobeAsia,
  FaHeartbeat,
  FaRocket,
  FaShieldAlt,
  FaStar
} from "react-icons/fa";

const AboutUs = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const teamMembers = [
    {
      name: "Ankita Jena",
      role: "Full Stack Developer & Founder",
      img: "https://randomuser.me/api/portraits/women/44.jpg",
      github: "https://github.com/ankitajena2003",
      linkedin: "https://www.linkedin.com/in/ankita-jena-b78385348",
      description: "Passionate about creating innovative solutions for modern transportation needs."
    },
    {
      name: "Ram",
      role: "Full Stack Developer",
      img: "https://randomuser.me/api/portraits/men/12.jpg",
      github: "https://github.com/",
      linkedin: "https://www.linkedin.com/",
      description: "Expert in backend systems and database optimization."
    },
    {
      name: "Krishna Nayak",
      role: "Frontend Developer",
      img: "https://randomuser.me/api/portraits/women/45.jpg",
      github: "https://github.com/krishna150424",
      linkedin: "https://www.linkedin.com/in/krishna-nayak-05237b369?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app",
      description: "UI/UX specialist focused on creating intuitive user experiences."
    }
  ];

  const stats = [
    { icon: FaUsers, number: "10,000+", label: "Happy Customers" },
    { icon: FaCarSide, number: "500+", label: "Vehicles" },
    { icon: FaGlobeAsia, number: "50+", label: "Cities" },
    { icon: FaAward, number: "5", label: "Years Experience" }
  ];

  const values = [
    {
      icon: FaHeartbeat,
      title: "Customer First",
      description: "We prioritize our customers' needs and satisfaction above everything else.",
      color: "text-red-400"
    },
    {
      icon: FaRocket,
      title: "Innovation",
      description: "Constantly evolving with the latest technology to provide better services.",
      color: "text-blue-400"
    },
    {
      icon: FaShieldAlt,
      title: "Trust & Safety",
      description: "Ensuring the highest standards of safety and reliability for all our users.",
      color: "text-green-400"
    },
    {
      icon: FaStar,
      title: "Excellence",
      description: "Committed to delivering exceptional quality in every aspect of our service.",
      color: "text-yellow-400"
    }
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
        {/* Hero Section */}
        <section className="relative pt-20 pb-16 overflow-hidden">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div 
              className="absolute top-20 left-10 w-64 h-64 bg-primary-400/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1, 1.2, 1],
                x: [0, 50, 0],
                y: [0, -30, 0]
              }}
              transition={{ 
                duration: 20,
                repeat: Infinity,
                ease: "easeInOut" 
              }}
            />
            <motion.div 
              className="absolute bottom-20 right-10 w-96 h-96 bg-secondary-400/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1.2, 1, 1.2],
                rotate: [0, 180, 360] 
              }}
              transition={{ 
                duration: 25,
                repeat: Infinity,
                ease: "linear" 
              }}
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mb-8"
              >
                <FaCarSide className="text-white text-3xl" />
              </motion.div>
              
              <h1 className="text-4xl md:text-6xl font-heading font-bold text-white mb-6">
                About <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">RidePe</span>
              </h1>
              
              <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                We're revolutionizing the car rental industry with innovative technology, 
                exceptional service, and a commitment to making transportation accessible to everyone.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-lg rounded-full mb-4">
                    <stat.icon className="text-primary-400 text-2xl" />
                  </div>
                  <div className="text-3xl font-bold text-white mb-2">{stat.number}</div>
                  <div className="text-gray-300">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Our Story Section */}
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-6">
                  Our Story
                </h2>
                <div className="space-y-4 text-gray-300 leading-relaxed">
                  <p>
                    Founded in 2019, RidePe started with a simple mission: to make car rentals 
                    more accessible, affordable, and convenient for everyone. What began as a small 
                    startup has grown into one of India's leading car rental platforms.
                  </p>
                  <p>
                    We recognized the challenges people faced when trying to rent a car - complex 
                    booking processes, hidden fees, and limited options. Our team set out to 
                    revolutionize this experience by leveraging technology and focusing on 
                    customer satisfaction.
                  </p>
                  <p>
                    Today, we're proud to serve thousands of customers across multiple cities, 
                    offering a diverse fleet of vehicles and maintaining the highest standards 
                    of service quality.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                  <img 
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80"
                    alt="Our Journey"
                    className="w-full h-64 object-cover rounded-xl mb-6"
                  />
                  <h3 className="text-xl font-semibold text-white mb-2">Our Vision</h3>
                  <p className="text-gray-300">
                    To become the most trusted and innovative car rental platform, 
                    connecting people with their perfect ride for every journey.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
                Our Values
              </h2>
              <p className="text-gray-300 max-w-2xl mx-auto">
                The principles that guide everything we do and help us deliver exceptional experiences.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
                >
                  <div className={`inline-flex items-center justify-center w-12 h-12 ${value.color} bg-white/10 rounded-lg mb-4`}>
                    <value.icon className="text-xl" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">{value.title}</h3>
                  <p className="text-gray-300 text-sm">{value.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
                Meet Our Team
              </h2>
              <p className="text-gray-300 max-w-2xl mx-auto">
                The passionate individuals behind RidePe, working tirelessly to revolutionize your car rental experience.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {teamMembers.map((member, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 text-center group"
                >
                  <div className="relative mb-4">
                    <img
                      src={member.img}
                      alt={member.name}
                      className="w-24 h-24 rounded-full mx-auto object-cover"
                    />
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-500/20 to-secondary-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  
                  <h3 className="text-white font-semibold text-lg mb-1">{member.name}</h3>
                  <p className="text-primary-400 font-medium mb-3">{member.role}</p>
                  <p className="text-gray-300 text-sm mb-4">{member.description}</p>
                  
                  <div className="flex justify-center space-x-4">
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
                    >
                      <FaGithub className="text-white w-5 h-5" />
                    </a>
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
                    >
                      <FaLinkedin className="text-blue-400 w-5 h-5" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 relative">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
            >
              <h2 className="text-3xl font-heading font-bold text-white mb-4">
                Ready to Start Your Journey?
              </h2>
              <p className="text-gray-300 mb-8">
                Join thousands of satisfied customers who trust RidePe for their transportation needs.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = '/cars'}
                className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 hover:shadow-glow-pink transform hover:-translate-y-0.5"
              >
                Explore Our Cars
              </motion.button>
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default AboutUs;
