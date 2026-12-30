const About = () => {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="self-center text-4xl">About</h1>
      <div>
        <a
          className="text-(--text-link) hover:text-(--text-hover)"
          href="https://rickandmortyapi.com/"
        >
          The Rick and Morty API
        </a>{' '}
        based application. It Provides information about the show&#39;s characters.
      </div>
      <ul className="self-end flex gap-6 justify-center">
        <li>
          <a
            className="text-(--text-link) hover:text-(--text-hover)"
            href="https://rs.school/courses/reactjs"
          >
            RSS React Course{' '}
          </a>
        </li>
        <li>
          <a
            className="text-(--text-link) hover:text-(--text-hover)"
            href="https://github.com/nikskr"
          >
            Author&apos;s GitHub Profile
          </a>
        </li>
      </ul>
    </div>
  );
};

export default About;
