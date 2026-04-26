// app/page.tsx
"use client";

import { useRouter } from "next/navigation";
import {
  ArrowRight,
  GraduationCap,
  BookOpen,
  Users,
  Building2,
  CheckCircle,
  Star,
  Shield,
  Award,
  Globe,
  TrendingUp,
  ChevronRight,
} from "lucide-react";
import Container from "@/components/Container";

export default function HomePage() {
  const router = useRouter();

  const stats = [
    { icon: Users, value: "5,000+", label: "Students" },
    { icon: GraduationCap, value: "50+", label: "Programmes" },
    { icon: Building2, value: "2", label: "Campuses" },
    { icon: Award, value: "15+", label: "Years of Excellence" },
  ];

  const programmes = [
    {
      icon: BookOpen,
      title: "Business Administration",
      description:
        "Develop essential business skills with specializations in Accounting, Banking & Finance, Marketing, and HR Management.",
      options: [
        "Accounting",
        "Banking & Finance",
        "Marketing",
        "HR Management",
      ],
    },
    {
      icon: TrendingUp,
      title: "Information Technology",
      description:
        "Master the latest technologies with programmes in Computer Science, ICT, and Logistics & Supply Chain Management.",
      options: ["Computer Science", "ICT", "Logistics & Supply Chain"],
    },
    {
      icon: Globe,
      title: "Media & Communication",
      description:
        "Build a career in media with specializations in Public Relations, Advertising, and Print & Broadcast Journalism.",
      options: ["Public Relations", "Broadcast Journalism", "Advertising"],
    },
    {
      icon: Shield,
      title: "Health Sciences",
      description:
        "Pursue a career in healthcare with our Nursing and Midwifery programmes.",
      options: ["Nursing", "Midwifery"],
    },
  ];

  const features = [
    {
      icon: CheckCircle,
      title: "Accredited Programmes",
      description:
        "All programmes are fully accredited by the National Accreditation Board.",
    },
    {
      icon: Users,
      title: "Expert Faculty",
      description:
        "Learn from experienced lecturers and industry professionals.",
    },
    {
      icon: Building2,
      title: "Modern Facilities",
      description:
        "State-of-the-art laboratories, libraries, and learning spaces.",
    },
    {
      icon: Globe,
      title: "Global Perspective",
      description: "International partnerships and exchange opportunities.",
    },
  ];

  const testimonials = [
    {
      name: "Akua Mensah",
      programme: "B.Sc. Business Administration",
      quote:
        "Kessben University provided me with the skills and confidence to start my own business. The practical approach to learning was invaluable.",
      year: "2022 Graduate",
    },
    {
      name: "Kwame Asante",
      programme: "B.Sc. Computer Science",
      quote:
        "The IT programme at Kessben prepared me for the tech industry. I landed a job at a leading tech company before graduation.",
      year: "2023 Graduate",
    },
    {
      name: "Ama Serwaa",
      programme: "B.Sc. Nursing",
      quote:
        "The hands-on clinical experience and dedicated faculty made all the difference in my nursing education.",
      year: "2021 Graduate",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-indigo-900 via-blue-900 to-slate-900 text-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 1px, transparent 1px)`,
              backgroundSize: "50px 50px",
            }}
          />
        </div>

        <div className="relative">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pt-12 pb-36">
              <div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/20 text-sm mb-6">
                  <Star className="h-4 w-4 mr-2 text-yellow-400" />
                  Applications Open for 2025/2026 Academic Year
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                  Shape Your Future at{" "}
                  <span className="text-transparent bg-clip-text bg-cyan-300">
                    Kessben University
                  </span>
                </h1>

                <p className="text-lg text-gray-300 mb-8 max-w-xl leading-relaxed">
                  Join a community of scholars dedicated to excellence,
                  innovation, and leadership. Start your journey towards a
                  successful career today.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => router.push("/dashboard/payment")}
                    className="inline-flex items-center justify-center md:px-6 py-3 bg-white text-indigo-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Apply Now
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </button>
                  <button
                    onClick={() => router.push("/programmes")}
                    className="inline-flex items-center justify-center px-6 py-3 border border-white/30 text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
                  >
                    Explore Programmes
                    <ChevronRight className="h-5 w-5 ml-2" />
                  </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12">
                  {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <div key={index} className="text-center">
                        <Icon className="h-6 w-6 mx-auto mb-2 text-blue-400" />
                        <p className="text-2xl font-bold">{stat.value}</p>
                        <p className="text-xs text-gray-400">{stat.label}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hero Image/Illustration */}
              <div className="hidden lg:block">
                <div className="relative">
                  <div className="absolute inset-0 bg-cyan-500 rounded-2xl opacity-20 blur-3xl"></div>
                  <div className="relative bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
                    <div className="grid grid-cols-2 gap-4">
                      {programmes.map((programme, index) => (
                        <div
                          key={index}
                          className="bg-white/10 rounded-xl p-4 border border-white/20 hover:bg-white/20 transition-colors cursor-pointer"
                        >
                          <programme.icon className="h-8 w-8 text-blue-400 mb-2" />
                          <h3 className="text-sm font-semibold">
                            {programme.title}
                          </h3>
                          <p className="text-xs text-gray-400 mt-1">
                            {programme.options.length} specializations
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0 60L48 50C96 40 192 20 288 20C384 20 480 40 576 55C672 70 768 80 864 75C960 70 1056 50 1152 40C1248 30 1344 30 1392 30L1440 30V120H1392C1344 120 1248 120 1152 120C1056 120 960 120 864 120C768 120 672 120 576 120C480 120 384 120 288 120C192 120 96 120 48 120H0V60Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24 bg-white">
        <Container>
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Kessben University?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We provide quality education that prepares students for success in
              their chosen careers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-7 w-7 text-indigo-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Programmes Section */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Our Programmes
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Choose from a wide range of undergraduate programmes designed to
              meet industry demands.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {programmes.map((programme, index) => {
              const Icon = programme.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-all"
                >
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0">
                      <Icon className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {programme.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        {programme.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {programme.options.map((option, optIndex) => (
                          <span
                            key={optIndex}
                            className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium"
                          >
                            {option}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <button
              onClick={() => router.push("/programmes")}
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              View All Programmes
              <ArrowRight className="h-5 w-5 ml-2" />
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              What Our Students Say
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Hear from our graduates about their experience at Kessben
              University.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-xl p-6 border border-gray-200"
              >
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-gray-600 text-sm mb-4 italic">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
                <div className="border-t border-gray-200 pt-4">
                  <p className="text-sm font-semibold text-gray-900">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {testimonial.programme}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {testimonial.year}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-lg text-indigo-100 mb-8 max-w-2xl mx-auto">
            Apply now and take the first step towards a successful career. Our
            admissions team is here to help you through every step of the
            process.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => router.push("/dashboard/payment")}
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Apply Now
              <ArrowRight className="h-5 w-5 ml-2" />
            </button>
            <button
              onClick={() => router.push("/contact")}
              className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
            >
              Contact Admissions
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
