import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import book_styles from '../css/books.module.css';
import { UserListItem } from '@server/users';
import { deleteUser, fetchUsers } from './users.api';
import { fetchCurrentUser } from '../auth/auth.api';

export function UsersPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    fetchCurrentUser()
      .then((me) => setCurrentUserId(me.id))
      .catch(() => setCurrentUserId(null));
  }, []);

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      'Vuoi davvero cancellare questo utente?'
    );

    if (!confirmed) return;

    try {
      await deleteUser(id);
      setUsers((current) => current.filter((user) => user.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <main className={book_styles.page}>
        <section className={book_styles.card}>
          <p className={book_styles.message}>Caricamento utenti...</p>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className={book_styles.page}>
        <section className={book_styles.card}>
          <p className={book_styles.error}>{error}</p>
        </section>
      </main>
    );
  }

  return (
    <main className={book_styles.page}>
      <section className={clsx(book_styles.card, book_styles.cardLarge)}>
        <header className={book_styles.header}>
          <h1 className={book_styles.title}>👥 Utenti</h1>
          <p className={book_styles.subtitle}>
            Elenco degli utenti registrati nell'applicazione.
          </p>
        </header>

        {/*
          Il pulsante "Nuovo utente" è predisposto ma disabilitato.
        */}
        <button
          className={book_styles.button}
          disabled
          title="Crea utente"
        >
          Nuovo utente
        </button>

        {users.length === 0 ? (
          <p className={book_styles.message}>Nessun utente registrato.</p>
        ) : (
          <div className={book_styles.tableWrapper}>
            <table className={book_styles.table}>
              <thead>
                <tr>
                  <th className={book_styles.th}>ID</th>
                  <th className={book_styles.th}>Nome</th>
                  <th className={book_styles.th}>Email</th>
                  <th className={book_styles.th}>Ruolo</th>
                  <th className={book_styles.th}>Azioni</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className={book_styles.row}>
                    <td className={book_styles.td}>{user.id}</td>
                    <td className={book_styles.titleCell}>{user.name}</td>
                    <td className={book_styles.td}>{user.email}</td>
                    <td className={book_styles.td}>{user.role}</td>
                    <td className={book_styles.td}>
                      {/*
                        Il pulsante "Modifica" è predisposto ma disabilitato.
                      */}
                      <button
                        className={book_styles.secondaryButton}
                        disabled
                        title="Modifica utente"
                      >
                        Modifica
                      </button>

                      <button
                        className={book_styles.dangerButton}
                        onClick={() => handleDelete(user.id)}
                        disabled={user.id === currentUserId}
                        title={user.id === currentUserId ? 'Non puoi eliminare il tuo stesso account' : undefined}
                      >
                        Elimina
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
