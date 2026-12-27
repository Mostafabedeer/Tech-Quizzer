function Header() {
  return (
    <header className='app-header'>
      <h1 className='app-brand'>
        <img
          className='app-brand__logo'
          src={`${process.env.PUBLIC_URL}/tech_quizzer_logo.png`}
          alt='Tech Quizzer'
        />
      </h1>
      <p>Fast, focused programming practice</p>
    </header>
  );
}

export default Header;
