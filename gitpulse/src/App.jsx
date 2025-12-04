import React, { useState, useEffect } from 'react';

const Header = () => (
  <header className="bg-[#0d1117] border-b border-[#30363d] sticky top-0 z-10">
    <div className="container mx-auto px-4 py-4 flex justify-between items-center">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
          <i className="fas fa-chart-pulse text-white"></i>
        </div>
        <h1 className="text-2xl font-bold text-white">
          GitPulse <span className="text-gray-400">– GitHub Analytics</span>
        </h1>
      </div>
    </div>
  </header>
);

const UserInput = ({ onAnalyze, error, loading }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim() && !loading) {
      onAnalyze(inputValue.trim());
    }
  };

  return (
    <section className="max-w-2xl mx-auto mb-12 animate-fade-in">
      <div className="card p-8 glow">
        <h2 className="text-2xl font-bold text-white mb-2">Analyze GitHub Profile</h2>
        <p className="text-gray-400 mb-6">Enter a GitHub username to fetch and analyze their public data</p>
        
        <form onSubmit={handleSubmit} className="flex space-x-4">
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Enter GitHub username" 
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            disabled={loading}
          />
          <button 
            type="submit"
            disabled={loading || !inputValue.trim()}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-medium rounded-lg px-6 py-3 transition-all duration-300 flex items-center space-x-2 disabled:cursor-not-allowed"
          >
            <i className="fas fa-chart-line"></i>
            <span>{loading ? 'Analyzing...' : 'Analyze'}</span>
          </button>
        </form>
        
        {error && (
          <div className="mt-4 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-300">
            <i className="fas fa-exclamation-triangle mr-2"></i>
            <span>{error}</span>
          </div>
        )}
        
        <div className="mt-4 flex justify-center">
          <button 
            onClick={() => { setInputValue('octocat'); onAnalyze('octocat'); }}
            disabled={loading}
            className="text-blue-400 hover:text-blue-300 transition-colors text-sm flex items-center space-x-1 disabled:opacity-50"
          >
            <i className="fas fa-lightbulb"></i>
            <span>Try example: octocat</span>
          </button>
        </div>
      </div>
    </section>
  );
};

const LoadingState = () => (
  <div className="max-w-4xl mx-auto">
    <div className="card p-8">
      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mb-4 animate-pulse">
          <i className="fas fa-chart-line text-white text-xl"></i>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Fetching GitHub Data</h3>
        <p className="text-gray-400 mb-6">This may take a few seconds</p>
        <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full loading-shimmer"></div>
        </div>
      </div>
    </div>
  </div>
);

const UserProfile = ({ userData }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="card p-6 mb-8">
      <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
        <img 
          src={userData.avatar_url} 
          alt="Avatar" 
          className="w-24 h-24 rounded-full border-4 border-gray-800"
        />
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-white">
                {userData.name || userData.login}
              </h2>
              <p className="text-gray-400 mt-1">
                {userData.bio || 'No bio available'}
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <a 
                href={userData.html_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 text-white font-medium rounded-lg px-4 py-2 transition-colors"
              >
                <i className="fab fa-github"></i>
                <span>View Profile</span>
              </a>
            </div>
          </div>
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            {userData.location && (
              <div className="flex items-center space-x-2">
                <i className="fas fa-map-marker-alt text-gray-500"></i>
                <span className="text-gray-300">{userData.location}</span>
              </div>
            )}
            {userData.blog && (
              <div className="flex items-center space-x-2">
                <i className="fas fa-link text-gray-500"></i>
                <a 
                  href={userData.blog} 
                  className="text-blue-400 hover:underline"
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  {userData.blog}
                </a>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <i className="fas fa-calendar-alt text-gray-500"></i>
              <span className="text-gray-300">Joined {formatDate(userData.created_at)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricsCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: 'text-blue-500',
    yellow: 'text-yellow-500',
    green: 'text-green-500',
    purple: 'text-purple-500'
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <i className={`fas ${icon} ${colorClasses[color]} text-xl`}></i>
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="text-gray-400 text-sm mt-2">Public {title.toLowerCase()}</p>
    </div>
  );
};

const SkillAnalyzer = ({ repos }) => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyzeSkills();
  }, [repos]);

  const analyzeSkills = async () => {
    setLoading(true);
    const detectedSkills = new Set();

    // Analyze languages from repositories
    const languages = new Set();
    repos.forEach(repo => {
      if (repo.language) {
        languages.add(repo.language);
      }
    });

    // Add base programming languages
    languages.forEach(lang => {
      if (['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'CSS', 'HTML', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin'].includes(lang)) {
        detectedSkills.add(lang);
      }
    });

    // Analyze package.json files and other config files
    for (const repo of repos.slice(0, 20)) {
      try {
        const packageJsonResponse = await fetch(`https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/package.json`);
        if (packageJsonResponse.ok) {
          const packageJson = await packageJsonResponse.json();
          const allDeps = {
            ...packageJson.dependencies,
            ...packageJson.devDependencies
          };

          if (allDeps.react) detectedSkills.add('React');
          if (allDeps.vue) detectedSkills.add('Vue');
          if (allDeps.angular) detectedSkills.add('Angular');
          if (allDeps.svelte) detectedSkills.add('Svelte');
          if (allDeps.next) detectedSkills.add('Next.js');
          if (allDeps.nuxt) detectedSkills.add('Nuxt.js');
          if (allDeps.express) detectedSkills.add('Express');
          if (allDeps.koa) detectedSkills.add('Koa');
          if (allDeps.nestjs) detectedSkills.add('NestJS');
          if (allDeps.jquery) detectedSkills.add('jQuery');
          if (allDeps.tailwindcss) detectedSkills.add('TailwindCSS');
          if (allDeps.bootstrap) detectedSkills.add('Bootstrap');
          if (allDeps['@material-ui/core']) detectedSkills.add('Material-UI');
          if (allDeps.vite) detectedSkills.add('Vite');
          if (allDeps.webpack) detectedSkills.add('Webpack');
          if (allDeps.jest) detectedSkills.add('Jest');
          if (allDeps.mocha) detectedSkills.add('Mocha');
          if (allDeps.cypress) detectedSkills.add('Cypress');
          if (allDeps.redux) detectedSkills.add('Redux');
          if (allDeps.mongoose) detectedSkills.add('Mongoose');
          if (allDeps.sequelize) detectedSkills.add('Sequelize');
          if (allDeps.prisma) detectedSkills.add('Prisma');
        }

        const requirementsResponse = await fetch(`https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/requirements.txt`);
        if (requirementsResponse.ok) detectedSkills.add('Python Libraries');

        const dockerfileResponse = await fetch(`https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/Dockerfile`);
        if (dockerfileResponse.ok) detectedSkills.add('Docker');

      } catch (error) {
        continue;
      }
    }

    repos.forEach(repo => {
      const nameAndDesc = (repo.name + ' ' + (repo.description || '')).toLowerCase();
      if (nameAndDesc.includes('react')) detectedSkills.add('React');
      if (nameAndDesc.includes('vue')) detectedSkills.add('Vue');
      if (nameAndDesc.includes('angular')) detectedSkills.add('Angular');
      if (nameAndDesc.includes('node') || nameAndDesc.includes('express')) detectedSkills.add('Node.js');
      if (nameAndDesc.includes('mongodb')) detectedSkills.add('MongoDB');
      if (nameAndDesc.includes('postgres')) detectedSkills.add('PostgreSQL');
      if (nameAndDesc.includes('mysql')) detectedSkills.add('MySQL');
      if (nameAndDesc.includes('redis')) detectedSkills.add('Redis');
      if (nameAndDesc.includes('docker')) detectedSkills.add('Docker');
      if (nameAndDesc.includes('aws')) detectedSkills.add('AWS');
    });

    setSkills(Array.from(detectedSkills).sort());
    setLoading(false);
  };

  const getSkillCategory = (skill) => {
    const categories = {
      'JavaScript': 'language', 'TypeScript': 'language', 'Python': 'language', 'Java': 'language',
      'C++': 'language', 'CSS': 'language', 'HTML': 'language', 'PHP': 'language', 'Ruby': 'language',
      'Go': 'language', 'Rust': 'language', 'Swift': 'language', 'Kotlin': 'language',
      'React': 'frontend', 'Vue': 'frontend', 'Angular': 'frontend', 'Svelte': 'frontend',
      'Next.js': 'frontend', 'Nuxt.js': 'frontend', 'jQuery': 'frontend',
      'Node.js': 'backend', 'Express': 'backend', 'Koa': 'backend', 'NestJS': 'backend',
      'TailwindCSS': 'styling', 'Bootstrap': 'styling', 'Material-UI': 'styling',
      'Vite': 'tool', 'Webpack': 'tool', 'Jest': 'testing', 'Mocha': 'testing', 'Cypress': 'testing',
      'Redux': 'state', 'MongoDB': 'database', 'PostgreSQL': 'database', 'MySQL': 'database',
      'Redis': 'database', 'Mongoose': 'database', 'Sequelize': 'database', 'Prisma': 'database',
      'Docker': 'devops', 'AWS': 'cloud', 'Python Libraries': 'package'
    };
    return categories[skill] || 'other';
  };

  const getCategoryColor = (category) => {
    const colors = {
      language: 'bg-blue-500', frontend: 'bg-green-500', backend: 'bg-purple-500',
      styling: 'bg-pink-500', tool: 'bg-yellow-500', testing: 'bg-red-500',
      state: 'bg-indigo-500', database: 'bg-orange-500', devops: 'bg-teal-500',
      cloud: 'bg-cyan-500', package: 'bg-lime-500', other: 'bg-gray-500'
    };
    return colors[category] || 'bg-gray-500';
  };

  if (loading) {
    return (
      <div className="card p-6 mb-8">
        <h3 className="text-lg font-semibold text-white mb-4">Skill Analysis</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-400">Analyzing skills...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Skill Analysis</h3>
        <div className="text-sm text-gray-400">
          {skills.length} skills detected
        </div>
      </div>
      
      <div className="mb-4">
        <p className="text-gray-300 mb-3">
          <strong>This user is skilled in:</strong>
        </p>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => {
            const category = getSkillCategory(skill);
            return (
              <span
                key={index}
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(category)} text-white`}
              >
                {skill}
              </span>
            );
          })}
        </div>
      </div>

      {skills.length === 0 && (
        <div className="text-center py-4 text-gray-400">
          No specific skills detected from public repositories
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500">
        <p>Skills detected from: Programming languages, package.json files, configuration files, and repository analysis</p>
      </div>
    </div>
  );
};

const CareerAnalyzer = ({ userData, repos, skills }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeEligibility = () => {
    if (!jobDescription.trim()) return;
    
    setLoading(true);
    
    setTimeout(() => {
      const analysisResult = performCareerAnalysis(userData, repos, skills, jobDescription);
      setAnalysis(analysisResult);
      setLoading(false);
    }, 1500);
  };

  const performCareerAnalysis = (userData, repos, skills, jobDescription) => {
    const jobKeywords = extractKeywords(jobDescription.toLowerCase());
    const matchScore = calculateMatchScore(skills, jobKeywords, repos);
    
    return {
      matchPercentage: matchScore,
      eligibility: getEligibilityVerdict(matchScore),
      matchedSkills: getMatchedSkills(skills, jobKeywords),
      missingSkills: getMissingSkills(skills, jobKeywords),
      experienceFit: analyzeExperienceFit(repos, jobKeywords),
      resumeFeedback: generateResumeFeedback(userData, repos),
      roadmap: generateRoadmap(skills, jobKeywords),
      resumeSuggestions: generateResumeSuggestions(),
      githubSuggestions: generateGithubSuggestions(repos),
      recommendation: generateRecommendation(matchScore)
    };
  };

  const extractKeywords = (text) => {
    const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
    const techKeywords = [
      'javascript', 'python', 'java', 'react', 'vue', 'angular', 'node', 'express', 
      'mongodb', 'sql', 'postgresql', 'mysql', 'docker', 'kubernetes', 'aws', 
      'azure', 'gcp', 'typescript', 'html', 'css', 'tailwind', 'bootstrap',
      'git', 'github', 'rest', 'api', 'graphql', 'linux', 'nginx', 'apache',
      'machine learning', 'ml', 'ai', 'data science', 'analytics', 'tableau',
      'power bi', 'excel', 'r', 'pandas', 'numpy', 'tensorflow', 'pytorch'
    ];
    
    const words = text.split(/\W+/).filter(word => 
      word.length > 2 && !commonWords.has(word) && techKeywords.includes(word)
    );
    
    return [...new Set(words)];
  };

  const calculateMatchScore = (skills, jobKeywords, repos) => {
    let score = 0;
    const userSkills = skills.map(skill => skill.toLowerCase());
    
    const skillMatches = jobKeywords.filter(keyword => 
      userSkills.some(skill => skill.includes(keyword) || keyword.includes(skill))
    );
    score += (skillMatches.length / jobKeywords.length) * 60;
    
    const projectMatches = repos.filter(repo => 
      jobKeywords.some(keyword => 
        (repo.name + ' ' + (repo.description || '')).toLowerCase().includes(keyword)
      )
    ).length;
    score += (projectMatches / Math.max(repos.length, 1)) * 20;
    
    const hasMeaningfulRepos = repos.filter(repo => 
      !repo.fork && repo.size > 100 && repo.description
    ).length > 2;
    score += hasMeaningfulRepos ? 10 : 5;
    
    const hasGoodProfile = userData.bio && userData.bio.length > 20;
    score += hasGoodProfile ? 10 : 5;
    
    return Math.min(Math.round(score), 100);
  };

  const getEligibilityVerdict = (score) => {
    if (score >= 80) return 'Eligible';
    if (score >= 60) return 'Partially Eligible';
    return 'Needs Improvement';
  };

  const getMatchedSkills = (skills, jobKeywords) => {
    return skills.filter(skill => 
      jobKeywords.some(keyword => 
        skill.toLowerCase().includes(keyword) || keyword.includes(skill.toLowerCase())
      )
    );
  };

  const getMissingSkills = (skills, jobKeywords) => {
    const userSkills = skills.map(s => s.toLowerCase());
    return jobKeywords.filter(keyword => 
      !userSkills.some(skill => skill.includes(keyword) || keyword.includes(skill))
    );
  };

  const analyzeExperienceFit = (repos, jobKeywords) => {
    const relevantRepos = repos.filter(repo => 
      jobKeywords.some(keyword => 
        (repo.name + ' ' + (repo.description || '')).toLowerCase().includes(keyword)
      )
    );
    
    return {
      relevantCount: relevantRepos.length,
      totalRepos: repos.length,
      hasStrongProjects: relevantRepos.some(repo => repo.stargazers_count > 5 || repo.forks_count > 2)
    };
  };

  const generateResumeFeedback = (userData, repos) => {
    const feedback = {
      strengths: [],
      weaknesses: [],
      improvements: []
    };
    
    if (userData.bio) feedback.strengths.push('Professional bio present');
    if (repos.length > 5) feedback.strengths.push('Good number of projects');
    if (repos.some(repo => repo.stargazers_count > 0)) feedback.strengths.push('Projects with community recognition');
    
    if (!userData.bio) feedback.weaknesses.push('Missing professional bio');
    if (repos.length < 3) feedback.weaknesses.push('Limited project portfolio');
    if (repos.filter(repo => !repo.fork).length < 3) feedback.weaknesses.push('Too many forked repositories');
    
    feedback.improvements.push('Add detailed README files to key projects');
    feedback.improvements.push('Include project demos and live links');
    feedback.improvements.push('Showcase problem-solving in project descriptions');
    
    return feedback;
  };

  const generateRoadmap = (skills, jobKeywords) => {
    const missing = getMissingSkills(skills, jobKeywords);
    const roadmap = {
      'Week 1-2': [],
      'Week 3-4': [],
      'Week 5-6': []
    };
    
    if (missing.length > 0) {
      roadmap['Week 1-2'] = [
        `Learn fundamentals of ${missing[0]}`,
        'Complete beginner tutorial or course',
        'Build a small practice project'
      ];
      
      if (missing.length > 1) {
        roadmap['Week 3-4'] = [
          `Deep dive into ${missing[1]}`,
          'Build a portfolio project',
          'Study best practices and patterns'
        ];
      }
      
      roadmap['Week 5-6'] = [
        'Combine multiple skills in a capstone project',
        'Contribute to open source',
        'Prepare project documentation'
      ];
    }
    
    return roadmap;
  };

  const generateResumeSuggestions = () => {
    return [
      'Use action verbs: "Developed", "Implemented", "Optimized"',
      'Include metrics: "Improved performance by 40%", "Reduced load time by 2s"',
      'Add technologies used in each project',
      'Include links to live demos and GitHub repositories',
      'Highlight problem-solving and impact'
    ];
  };

  const generateGithubSuggestions = (repos) => {
    return [
      'Add comprehensive README files with screenshots',
      'Include setup and installation instructions',
      'Showcase live demo links',
      'Add contribution guidelines for collaborative projects',
      'Regular commit activity with meaningful messages'
    ];
  };

  const generateRecommendation = (score) => {
    if (score >= 80) {
      return "Strong candidate! Focus on interview preparation and showcasing your best projects.";
    } else if (score >= 60) {
      return "Good foundation. Work on the missing skills and you'll be highly competitive.";
    } else {
      return "Need to build core skills. Follow the roadmap to become job-ready.";
    }
  };

  return (
    <div className="card p-6 mb-8">
      <h3 className="text-2xl font-bold text-white mb-4">🚀 AI Career Analyzer</h3>
      <p className="text-gray-400 mb-6">
        Analyze how well your skills match with any job description
      </p>

      <div className="mb-6">
        <label className="block text-gray-300 mb-2 font-medium">
          Paste Job Description:
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here to analyze your eligibility..."
          className="w-full h-32 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        />
      </div>

      <button
        onClick={analyzeEligibility}
        disabled={!jobDescription.trim() || loading}
        className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-medium rounded-lg px-6 py-3 transition-all duration-300 flex items-center space-x-2 disabled:cursor-not-allowed"
      >
        <i className="fas fa-chart-bar"></i>
        <span>{loading ? 'Analyzing...' : 'Analyze Eligibility'}</span>
      </button>

      {analysis && (
        <div className="mt-8 animate-fade-in">
          <div className="border-t border-gray-700 pt-6">
            
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
                <span className="text-3xl font-bold text-white">
                  {analysis.matchPercentage}%
                </span>
              </div>
              <h4 className="text-xl font-bold text-white mb-2">
                {analysis.eligibility}
              </h4>
              <p className="text-gray-400">
                Overall match with job requirements
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h5 className="text-lg font-semibold text-green-400 mb-3">
                  ✅ Matched Skills
                </h5>
                <div className="flex flex-wrap gap-2">
                  {analysis.matchedSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                  {analysis.matchedSkills.length === 0 && (
                    <span className="text-gray-400">No direct matches found</span>
                  )}
                </div>
              </div>

              <div>
                <h5 className="text-lg font-semibold text-red-400 mb-3">
                  ❌ Missing Skills
                </h5>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                  {analysis.missingSkills.length === 0 && (
                    <span className="text-green-400">All required skills matched!</span>
                  )}
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h5 className="text-lg font-semibold text-white mb-3">
                📊 Experience & Project Fit
              </h5>
              <p className="text-gray-300">
                {analysis.experienceFit.relevantCount} out of {analysis.experienceFit.totalRepos} repositories are relevant to this role.
                {analysis.experienceFit.hasStrongProjects ? ' Strong project portfolio!' : ' Consider building more targeted projects.'}
              </p>
            </div>

            <div className="mb-6">
              <h5 className="text-lg font-semibold text-white mb-3">
                📝 Resume Quality Check
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h6 className="font-semibold text-green-400 mb-2">Strengths</h6>
                  <ul className="text-sm text-gray-300 space-y-1">
                    {analysis.resumeFeedback.strengths.map((item, index) => (
                      <li key={index}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h6 className="font-semibold text-red-400 mb-2">Weaknesses</h6>
                  <ul className="text-sm text-gray-300 space-y-1">
                    {analysis.resumeFeedback.weaknesses.map((item, index) => (
                      <li key={index}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h6 className="font-semibold text-blue-400 mb-2">Improvements</h6>
                  <ul className="text-sm text-gray-300 space-y-1">
                    {analysis.resumeFeedback.improvements.map((item, index) => (
                      <li key={index}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h5 className="text-lg font-semibold text-white mb-3">
                🚀 Personalized Roadmap (30-60 Days)
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(analysis.roadmap).map(([week, tasks]) => (
                  <div key={week} className="bg-gray-800/50 rounded-lg p-4">
                    <h6 className="font-semibold text-yellow-400 mb-2">{week}</h6>
                    <ul className="text-sm text-gray-300 space-y-1">
                      {tasks.map((task, index) => (
                        <li key={index}>• {task}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <h5 className="text-lg font-semibold text-white mb-2">
                📌 Final Recommendation
              </h5>
              <p className="text-gray-300">{analysis.recommendation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const RepositoryList = ({ repos }) => {
  const [sortBy, setSortBy] = useState('stars');

  const sortedRepos = [...repos].sort((a, b) => {
    switch (sortBy) {
      case 'stars':
        return b.stargazers_count - a.stargazers_count;
      case 'updated':
        return new Date(b.pushed_at) - new Date(a.pushed_at);
      case 'language':
        return (a.language || 'Unknown').localeCompare(b.language || 'Unknown');
      default:
        return 0;
    }
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="card p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <h3 className="text-lg font-semibold text-white mb-4 sm:mb-0">
          All Repositories ({repos.length})
        </h3>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setSortBy('stars')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
              sortBy === 'stars' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <i className="fas fa-star"></i>
            <span>Stars</span>
          </button>
          
          <button
            onClick={() => setSortBy('updated')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
              sortBy === 'updated' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <i className="fas fa-clock"></i>
            <span>Last Updated</span>
          </button>
          
          <button
            onClick={() => setSortBy('language')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
              sortBy === 'language' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <i className="fas fa-code"></i>
            <span>Language</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {sortedRepos.map((repo) => (
          <div key={repo.id} className="border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <a 
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 font-medium text-lg"
                  >
                    {repo.name}
                  </a>
                  {repo.fork && (
                    <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                      Fork
                    </span>
                  )}
                </div>
                
                {repo.description && (
                  <p className="text-gray-400 text-sm mb-3">
                    {repo.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                  {repo.language && (
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <span>{repo.language}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-1">
                    <i className="fas fa-star text-yellow-400"></i>
                    <span>{repo.stargazers_count}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <i className="fas fa-code-branch text-green-400"></i>
                    <span>{repo.forks_count}</span>
                  </div>
                  
                  {repo.open_issues_count > 0 && (
                    <div className="flex items-center space-x-1">
                      <i className="fas fa-exclamation-circle text-red-400"></i>
                      <span>{repo.open_issues_count}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-1">
                    <i className="fas fa-clock text-gray-500"></i>
                    <span>Updated {formatDate(repo.pushed_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const EmptyState = ({ onTryExample }) => (
  <section className="max-w-2xl mx-auto text-center py-16 animate-fade-in">
    <div className="card p-12">
      <div className="w-20 h-20 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-6">
        <i className="fas fa-chart-bar text-gray-500 text-3xl"></i>
      </div>
      <h3 className="text-2xl font-bold text-white mb-4">No Data to Display</h3>
      <p className="text-gray-400 mb-8">Enter a GitHub username above to fetch and analyze their public data</p>
      <button 
        onClick={onTryExample}
        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium rounded-lg px-6 py-3 transition-all duration-300"
      >
        Try Example: octocat
      </button>
    </div>
  </section>
);

const Dashboard = ({ userData, repos, skills }) => {
  const totalStars = repos.reduce((acc, repo) => acc + repo.stargazers_count, 0);
  const totalForks = repos.reduce((acc, repo) => acc + repo.forks_count, 0);

  const metrics = [
    {
      title: 'Repositories',
      value: userData.public_repos,
      icon: 'fa-code-branch',
      color: 'blue'
    },
    {
      title: 'Stars',
      value: totalStars,
      icon: 'fa-star',
      color: 'yellow'
    },
    {
      title: 'Forks',
      value: totalForks,
      icon: 'fa-code-fork',
      color: 'green'
    },
    {
      title: 'Followers',
      value: userData.followers,
      icon: 'fa-users',
      color: 'purple'
    }
  ];

  return (
    <div className="animate-fade-in">
      <UserProfile userData={userData} />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((metric, index) => (
          <MetricsCard key={index} {...metric} />
        ))}
      </div>

      <SkillAnalyzer repos={repos} />

      <CareerAnalyzer userData={userData} repos={repos} skills={skills} />

      <RepositoryList repos={repos} />
    </div>
  );
};

function App() {
  const [userData, setUserData] = useState(null);
  const [repos, setRepos] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const extractSkillsFromRepos = (repos) => {
    const skillsSet = new Set();
    repos.forEach(repo => {
      if (repo.language) skillsSet.add(repo.language);
    });
    return Array.from(skillsSet);
  };

  const fetchData = async (username) => {
    if (!username) return;

    setLoading(true);
    setError(null);

    try {
      const userResponse = await fetch(`https://api.github.com/users/${username}`);
      
      if (!userResponse.ok) {
        if (userResponse.status === 404) {
          throw new Error('User not found');
        } else {
          throw new Error('Failed to fetch user data');
        }
      }
      
      const userData = await userResponse.json();
      setUserData(userData);

      let allRepos = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const reposResponse = await fetch(
          `https://api.github.com/users/${username}/repos?per_page=100&page=${page}&sort=updated`
        );
        const reposData = await reposResponse.json();
        
        if (reposData.length === 0) {
          hasMore = false;
        } else {
          allRepos = [...allRepos, ...reposData];
          page++;
        }
      }

      setRepos(allRepos);
      setSkills(extractSkillsFromRepos(allRepos));

    } catch (err) {
      setError(err.message);
      setUserData(null);
      setRepos([]);
      setSkills([]);
    } finally {
      setLoading(false);
    }
  };

  const showDashboard = userData && repos.length > 0 && !loading;
  const showEmptyState = !userData && !loading && !error;

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <UserInput 
          onAnalyze={fetchData} 
          error={error}
          loading={loading}
        />
        
        {loading && <LoadingState />}
        {showDashboard && <Dashboard userData={userData} repos={repos} skills={skills} />}
        {showEmptyState && <EmptyState onTryExample={() => fetchData('octocat')} />}
      </main>
      
      <footer className="bg-[#0d1117] border-t border-[#30363d] py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-gray-500">
          <p>GitPulse &copy; 2023 - GitHub Analytics Dashboard</p>
        </div>
      </footer>
    </div>
  );
}

export default App;