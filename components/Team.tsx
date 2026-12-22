import React from 'react';
import { TeamMember } from '../types';

// Monogram avatars (no random stock photos).
const monogram = (name: string, hue: number) => {
  const initials = name.split(' ').map(p => p[0]).join('').slice(0, 2);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hue},55%,28%)'/><stop offset='1' stop-color='hsl(${(hue + 40) % 360},65%,45%)'/></linearGradient></defs><rect width='200' height='200' fill='url(#g)'/><text x='100' y='122' font-family='Orbitron,Arial,sans-serif' font-weight='700' font-size='64' fill='white' text-anchor='middle'>${initials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const teamMembers: TeamMember[] = [
  { name: "Jonny Wiese", role: "Full Ecosystem Admin", avatarUrl: monogram("Jonny Wiese", 160) },
  { name: "Sean Hart", role: "AV & Backline App Lead", avatarUrl: monogram("Sean Hart", 30) },
  { name: "Kendra Collins", role: "Enigma Channel Psychic App Lead", avatarUrl: monogram("Kendra Collins", 280) },
  { name: "Daryl Brandt", role: "Peer Support & Outreach Lead", avatarUrl: monogram("Daryl Brandt", 200) }
];

const TeamMemberCard: React.FC<{ member: TeamMember }> = ({ member }) => (
  <div className="bg-brand-primary p-6 rounded-lg text-center transform transition duration-500 hover:scale-105 hover:shadow-xl group">
    <div className="relative inline-block">
        <img className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-white shadow-md" src={member.avatarUrl} alt={member.name} />
        <div className="absolute inset-0 rounded-full border-2 border-transparent group-hover:border-brand-accent transition-all duration-300 scale-110 group-hover:scale-125 opacity-0 group-hover:opacity-100"></div>
    </div>
    <h3 className="text-2xl font-bold font-display text-brand-text">{member.name}</h3>
    <p className="text-brand-cursive font-cursive text-xl">{member.role}</p>
  </div>
);

const Team: React.FC = () => {
  return (
    <section id="team" className="py-24 bg-brand-primary/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-brand-text">The Curators</h2>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">The visionaries steering our diverse application ecosystem.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {teamMembers.map(member => <TeamMemberCard key={member.name} member={member} />)}
        </div>
      </div>
    </section>
  );
};

export default Team;