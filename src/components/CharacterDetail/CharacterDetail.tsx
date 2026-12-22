import { getRouteApi, Link } from '@tanstack/react-router';

const routeApi = getRouteApi('/_home/$id');

const CharacterDetail = () => {
  const character = routeApi.useLoaderData();

  return (
    <div>
      <div>
        <h2>{character.name}</h2>
        <img src={character.image} alt={character.name} />
        <dl>
          <dt className="feature">Species:</dt>
          <dd className="value">{character.species}</dd>
          <dt className="feature">Gender:</dt>
          <dd className="value">{character.gender}</dd>
          <dt className="feature">Origin:</dt>
          <dd className="value">{character.origin.name}</dd>
          <dt className="feature">Location:</dt>
          <dd className="value">{character.location.name}</dd>
          <dt className="feature">Status:</dt>
          <dd className="value">{character.status}</dd>
        </dl>
      </div>
      <Link from="/$id" to="/" search={(prev) => prev}>
        Close
      </Link>
    </div>
  );
};

export default CharacterDetail;
