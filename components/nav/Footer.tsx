"use client";

import Link from "next/link";
import { Phone, Mail, MapPin, Clock, ArrowRight, Link2 } from "lucide-react";
import Logo from "../Logo";
import Container from "../Container";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "#" },
    { name: "Programmes", href: "#" },
    { name: "Contact", href: "#" },
  ];

  const studentLinks = [
    { name: "Apply Now", href: "/dashboard/payment" },
    { name: "My Applications", href: "/dashboard/applications" },
    { name: "Application Status", href: "/dashboard" },
    { name: "Help Center", href: "/dashboard/help" },
  ];

  const contactInfo = [
    {
      icon: MapPin,
      label: "Address",
      value: "Kuntanase, Ashanti Region, Ghana",
    },
    {
      icon: Phone,
      label: "Phone",
      value: "+233 (0) XX XXX XXXX",
    },
    {
      icon: Mail,
      label: "Email",
      value: "info@kessben.edu.gh",
    },
    {
      icon: Clock,
      label: "Office Hours",
      value: "Mon - Fri, 8:00 AM - 5:00 PM",
    },
  ];

  const socialLinks = [
    { icon: Link2, href: "#", label: "Facebook" },
    { icon: Link2, href: "#", label: "Twitter" },
    { icon: Link2, href: "#", label: "Instagram" },
    { icon: Link2, href: "#", label: "Youtube" },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* Main Footer */}
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12 py-20">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <Logo />
              <div>
                <h2 className="text-lg font-bold text-white">
                  Kessben University
                </h2>
                <p className="text-xs text-gray-400 -mt-0.5">College</p>
              </div>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-6 max-w-md">
              Kessben University College is committed to providing quality
              higher education that prepares students for successful careers and
              leadership roles in society.
            </p>

            {/* Social Links */}
            <div className="flex items-center space-x-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-gray-800 hover:bg-indigo-600 rounded-lg flex items-center justify-center transition-colors"
                    aria-label={social.label}
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors flex items-center group"
                  >
                    <span className="w-0 group-hover:w-4 transition-all duration-200 overflow-hidden">
                      <ArrowRight className="h-3 w-3 inline-block mr-1" />
                    </span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Student Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              For Students
            </h3>
            <ul className="space-y-3">
              {studentLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors flex items-center group"
                  >
                    <span className="w-0 group-hover:w-4 transition-all duration-200 overflow-hidden">
                      <ArrowRight className="h-3 w-3 inline-block mr-1" />
                    </span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3">
              {contactInfo.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label} className="flex items-start space-x-3">
                    <Icon className="h-5 w-5 text-gray-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500">{item.label}</p>
                      <p className="text-sm text-gray-300">{item.value}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 py-6">
        <Container>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              &copy; {currentYear} Kessben University College. All rights
              reserved.
            </p>
            <Link
              href="/admin/login"
              className="text-sm text-gray-500 hover:text-white transition-colors"
            >
              Admin Login
            </Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}
