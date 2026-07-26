import { useEffect, useState } from 'react'
import personService from './services/persons'
import './index.css'

const Filter = ({text, value, onChange}) => {
  return (
    <div> {text} <input value={value} onChange={onChange}/></div>
  )
}

const PersonForm = ({addPerson, newName, newNumber, handleOnChangeName, handleOnChangeNumber}) => {
  return (
    <form onSubmit={addPerson}>
      <div>name: <input value={newName} onChange={handleOnChangeName}/></div>
      <div>number <input value={newNumber} onChange={handleOnChangeNumber}/></div>
      <div><button type="submit">add</button></div>
    </form>
  )
}

const Persons = ({persons, filter, handleDelete}) => {
  return (
    <>
    {persons
      .filter(person=> person.name.toLowerCase().includes(filter.toLowerCase()))
      .map(person=><p key={person.name}>{person.name} {person.number} <button  type="button" onClick={() => handleDelete(person.id, person.name)}>delete</button></p>
      )}
    </>
  )
}

const Notification = ({message, messageType}) => {
  if(message === null){
    return null
  }

  return (
    <div className={messageType}>
      {message}
    </div>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  useEffect(() => {
    personService
    .getAll()
    .then(initialPersons => {
      setPersons(initialPersons)
    })
  }, [])

  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [succesMessage, setSuccesMessage] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  const handleOnChangeName = (event) => {
    setNewName(event.target.value)
  }

  const handleOnChangeNumber = (event) => {
    setNewNumber(event.target.value)
  }

  const handleOnChangeFilter = (event) => {
    setFilter(event.target.value)
  }

  const addPerson = (event) => {
    // tjrs au debut !
    event.preventDefault()

    // objet valide ? 
    if (newName === '' || newNumber === ''){
      alert('Name and number are required')
      return
    }

    const personObject = {
      name : newName,
      number : newNumber,
    }
    const existingPerson = persons.find(person => person.name === newName)

    // cas 1) la personne existe deja, on propose de mettre a jour son numero
    if (existingPerson !== undefined){
      const result = window.confirm(`${existingPerson.name} exists already, du you want to update his number?`)
      if(result){
        personService
        .update(existingPerson.id, personObject)
        .then(returnedPerson => {
        // map pour update uniquement le p ou l'id correspond
        setPersons(persons.map(p => 
          p.id !== existingPerson.id ? p : returnedPerson))
        setNewName('')
        setNewNumber('')
        setSuccesMessage(
          `${existingPerson.name} has been updated successfully`
        )
        setTimeout(()=> {
          setSuccesMessage(null)
        }, 5000)
        })
        .catch(error => {
          setErrorMessage(`${error.response.data.error}`)
          setTimeout(() => { 
            setErrorMessage(null)
          }, 5000)
        })
      }
      return
    }

    // cas 2) la personne n'existe pas encore, on l'ajoute simplement
    personService
    .create(personObject)
    .then(returnedPerson => {
      setPersons(persons.concat(returnedPerson))
      setNewName('')
      setNewNumber('')
      setSuccesMessage(
        `${returnedPerson.name} has been added succesfully`
      )
      setTimeout(() => {
      setSuccesMessage(null)
    }, 5000) 
    })
    .catch(error => {
      setErrorMessage(`${error.response.data.error}`)
      setTimeout(() => { 
        setErrorMessage(null)
      }, 5000)
    })
  }

  const handleDelete = (id, name) => {
    const result = window.confirm(`Souhaitez-vous vraiment supprimer ${name}`)
    if (result){
      return personService
      .deletePerson(id)
      // on garde les elements dont l'id est différent que celui qu'on vient de supprimer 
      .then(() => setPersons(persons.filter(p => p.id !== id)))
    }
  }


  return (
    <div>
      <h2>Phonebook</h2>

      <Notification message={succesMessage} messageType={'succes'}/>
      <Notification message={errorMessage} messageType={'error'}/>

      <Filter text={'filter shown with'} value={filter} onChange={handleOnChangeFilter}/>

      <h3>Add a new</h3>

      <PersonForm addPerson={addPerson} newName={newName} newNumber={newNumber} handleOnChangeName={handleOnChangeName} handleOnChangeNumber={handleOnChangeNumber}/>

      <h3>Numbers</h3>

      <Persons persons={persons} filter={filter} handleDelete={handleDelete}/>

    </div>
  )
}

export default App

// Traiter la saisie 
// 1. Créer la state (variable et son gestionnaire d'état)
// 2. Créer le handle onChange (qui appelle le gestionnaire d'état sur la value (event.target.value))
// 3. Lier l'input value ET handle onChange

// Traiter le formulaire
// 1. Créer le handler onSubmit
// 2. Dans le handler : preventDefault(), création objet, son ajout + reinit variable
// 3. Lier le formulaire au handler 