export default function ProfileCard({ user }) {
  return (
    <div className="bg-gray-800 p-6 rounded-2xl flex items-center gap-6 mb-8">
      <img
        src={user.avatar_url}
        alt="Avatar"
        className="w-32 h-32 rounded-full border-4 border-gray-700"
        
      />

      <div>
        <h2 className="text-2xl font-bold">{user.name || user.login}</h2>
        <p className="text-gray-300">{user.bio || "No bio available"}</p>
        <p className="mt-2">
          <strong>Followers:</strong> {user.followers} |{" "}
          <strong>Following:</strong> {user.following}
        </p>
        <p>
          <strong>Public Repos:</strong> {user.public_repos}
        </p>
      </div>
    </div>
  );
}
