//imports
import { useState, useEffect } from "react";
import css from "./App.module.css";
import NoteList from "../NoteList/NoteList";
import SearchBox from "../SearchBox/SearchBox";
import Modal from "../Modal/Modal";
import { useFetchNotes } from "../../services/noteService";
import toast, { Toaster } from "react-hot-toast";
import { useDebounce } from "use-debounce";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import NoteForm from "../NoteForm/NoteForm";
import Pagination from "../Pagination/Pagination";

export default function App() {
  //states
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rawSearch, setRawSearch] = useState("");

  //debounced logic
  const [debouncedSearch] = useDebounce(rawSearch, 300);

  //modal
  const closeModal = () => setIsModalOpen(false);
  const openModal = () => setIsModalOpen(true);

  //notes response
  const { data, isSuccess, isLoading, isError } = useFetchNotes(
    currentPage,
    debouncedSearch
  );

  //page reset after search(debounce)
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  //handle
  useEffect(() => {
    if (
      isSuccess &&
      data &&
      Array.isArray(data.notes) &&
      data.notes.length === 0
    ) {
      toast.error("No notes found.");
    }
  }, [isSuccess, data]);

  //render our project
  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onChange={(e) => setRawSearch(e.target.value)} />
        {data?.totalPages && data.totalPages > 1 && (
          <Pagination
            pageCount={data.totalPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        )}
        <button onClick={openModal} className={css.button}>
          Create note +
        </button>
      </header>
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      {data && Array.isArray(data.notes) && data.notes.length > 0 && (
        <NoteList notes={data.notes} />
      )}
      {isModalOpen && (
        <Modal onClose={closeModal}>
          <NoteForm onClose={closeModal} />
        </Modal>
      )}
      <Toaster />
    </div>
  );
}
