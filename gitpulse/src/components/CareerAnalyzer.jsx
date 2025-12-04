import React, { useState } from 'react';

const CareerAnalyzer = ({ userData, repos, skills }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeEligibility = () => {
    if (!jobDescription.trim()) return;
    
    setLoading(true);
    
    // Simulate analysis (in real app, this would be more sophisticated)
    setTimeout(() => {
      const analysisResult = performCareerAnalysis(userData, repos, skills, jobDescription);
      setAnalysis(analysisResult);
      setLoading(false);
    }, 1500);
  };

  const performCareerAnalysis = (userData, repos, skills, jobDescription) => {
    // Extract keywords from job description
    const jobKeywords = extractKeywords(jobDescription.toLowerCase());
    
    // Calculate match score
    const matchScore = calculateMatchScore(skills, jobKeywords, repos);
    
    // Generate analysis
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
    
    // Technical skills match (60%)
    const skillMatches = jobKeywords.filter(keyword => 
      userSkills.some(skill => skill.includes(keyword) || keyword.includes(skill))
    );
    score += (skillMatches.length / jobKeywords.length) * 60;
    
    // Experience/Projects match (20%)
    const projectMatches = repos.filter(repo => 
      jobKeywords.some(keyword => 
        (repo.name + ' ' + (repo.description || '')).toLowerCase().includes(keyword)
      )
    ).length;
    score += (projectMatches / Math.max(repos.length, 1)) * 20;
    
    // GitHub quality (10%)
    const hasMeaningfulRepos = repos.filter(repo => 
      !repo.fork && repo.size > 100 && repo.description
    ).length > 2;
    score += hasMeaningfulRepos ? 10 : 5;
    
    // Resume quality (10%)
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
    
    // Strengths
    if (userData.bio) feedback.strengths.push('Professional bio present');
    if (repos.length > 5) feedback.strengths.push('Good number of projects');
    if (repos.some(repo => repo.stargazers_count > 0)) feedback.strengths.push('Projects with community recognition');
    
    // Weaknesses
    if (!userData.bio) feedback.weaknesses.push('Missing professional bio');
    if (repos.length < 3) feedback.weaknesses.push('Limited project portfolio');
    if (repos.filter(repo => !repo.fork).length < 3) feedback.weaknesses.push('Too many forked repositories');
    
    // Improvements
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

      {/* Job Description Input */}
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

      {/* Analysis Results */}
      {analysis && (
        <div className="mt-8 animate-fade-in">
          <div className="border-t border-gray-700 pt-6">
            
            {/* Overall Match */}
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

            {/* Matched Skills */}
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

            {/* Experience Fit */}
            <div className="mb-6">
              <h5 className="text-lg font-semibold text-white mb-3">
                📊 Experience & Project Fit
              </h5>
              <p className="text-gray-300">
                {analysis.experienceFit.relevantCount} out of {analysis.experienceFit.totalRepos} repositories are relevant to this role.
                {analysis.experienceFit.hasStrongProjects ? ' Strong project portfolio!' : ' Consider building more targeted projects.'}
              </p>
            </div>

            {/* Resume Feedback */}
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

            {/* Roadmap */}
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

            {/* Final Recommendation */}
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

export default CareerAnalyzer;