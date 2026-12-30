import { getRouteApi, Link } from '@tanstack/react-router';

const routeApi = getRouteApi('/_home/$id');

const CharacterDetail = () => {
  const character = routeApi.useLoaderData();

  return (
    <div className="flex gap-6 border rounded-4xl p-6">
      <div>
        <h2 className="text-2xl">{character.name}</h2>
        <img className="my-3 rounded-2xl" src={character.image} alt={character.name} />
      </div>
      <div className="flex flex-col self-end">
        <dl>
          <dt>Species:</dt>
          <dd className="ml-10">{character.species}</dd>
          <dt>Gender:</dt>
          <dd className="ml-10">{character.gender}</dd>
          <dt>Origin:</dt>
          <dd className="ml-10">{character.origin.name}</dd>
          <dt>Location:</dt>
          <dd className="ml-10">{character.location.name}</dd>
          <dt>Status:</dt>
          <dd className="ml-10">{character.status}</dd>
        </dl>
        <Link
          className="mt-2 ml-20 inline-flex items-center justify-center justify-self-end self-end px-2 py-1 border rounded-lg border-solid hover:text-(--text-hover) hover:border-(--border-hover)"
          from="/$id"
          to="/"
          search={(prev) => prev}
        >
          Close
        </Link>
      </div>
    </div>
  );
};

export default CharacterDetail;
