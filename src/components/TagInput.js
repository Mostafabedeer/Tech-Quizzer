import { useEffect, useState } from "react";
import Loader from "./Loader";
import { useQuiz } from "../contexts/QuizContext";
import { fetchCategories } from "../api/quizApi";

function TagInput() {
  const { dispatch } = useQuiz();
  const [isLoading, setIsLoading] = useState(true);
  const [tag, setTag] = useState("Linux");
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);

  function handleAddTag() {
    dispatch({
      type: "addTag",
      payload: { category: tag, tags: selectedTags },
    });
  }

  function handleCategoryChange(value) {
    setTag(value);
    setSelectedTags([]);
  }

  const availableTags = tags.find((category) => category.name === tag)?.tags || [];

  useEffect(
    function () {
      let isCurrent = true;

      async function fetchTags() {
        try {
          setIsLoading(true);
          const categories = await fetchCategories();
          if (isCurrent) {
            setTags(categories);
            setTag((currentTag) =>
              categories.some((category) => category.name === currentTag)
                ? currentTag
                : categories[0].name,
            );
          }
        } catch (err) {
          if (isCurrent) {
            dispatch({
              type: "dataFailed",
              payload: err.message || "An error occurred while fetching categories.",
            });
          }
        } finally {
          if (isCurrent) setIsLoading(false);
        }
      }

      fetchTags();

      return () => {
        isCurrent = false;
      };
    },
    [dispatch],
  );

  return (
    <>
      {isLoading && <Loader />}
      {!isLoading && (
        <div className='main__content setup-panel'>
          <div className='step-heading'>
            <p className='eyebrow'>RANDOM PRACTICE · 01</p>
            <h2>Choose a category</h2>
            <p>Start broad, or narrow your practice with optional tags.</p>
          </div>
          <label className='form-field'>
            <span>Category</span>
            <select
              value={tag}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              {tags.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <div className='section-heading'>
            <h3>Tags <span>(optional)</span></h3>
            <p>Select any tags you want included in your question set.</p>
          </div>
          {availableTags.length > 0 ? (
            <div className='tag-options' role='group' aria-label='Filter by tags'>
              {availableTags.map((availableTag) => (
                <label
                  className={`tag-option ${selectedTags.includes(availableTag) ? "is-selected" : ""}`}
                  key={availableTag}
                >
                  <input
                    type='checkbox'
                    value={availableTag}
                    checked={selectedTags.includes(availableTag)}
                    onChange={(e) =>
                      setSelectedTags((currentTags) =>
                        e.target.checked
                          ? [...currentTags, availableTag]
                          : currentTags.filter((currentTag) => currentTag !== availableTag),
                      )
                    }
                  />
                  <span>{availableTag}</span>
                </label>
              ))}
            </div>
          ) : (
            <p className='empty-note'>No tags are listed for this category. You can continue without a tag filter.</p>
          )}
          <button className='btn btn-primary setup-next' onClick={handleAddTag}>
            <span>Continue</span>
          </button>
        </div>
      )}
    </>
  );
}

export default TagInput;
