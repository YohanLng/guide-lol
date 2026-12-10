import { describe, expect, it } from 'vitest'
import { analyserHash } from '../src/lib/router'
import { lireListe } from '../src/lib/stockage'

describe('routage', () => {
  it('format normal', () => expect(analyserHash('#/guides/ahri/matchups/Zed')).toEqual(['guides', 'ahri', 'matchups', 'Zed']))
  it('format court', () => expect(analyserHash('#guides--fizz--build')).toEqual(['guides', 'fizz', 'build']))
  it('ids à tirets conservés en format normal', () => expect(analyserHash('#/carte/fosse-baron')).toEqual(['carte', 'fosse-baron']))
  it('accueil', () => expect(analyserHash('')).toEqual([]))
  it('encodage', () => expect(analyserHash('#/guides/fizz/matchups/Twisted%20Fate')[3]).toBe('Twisted Fate'))
  it('encodage invalide toléré', () => expect(analyserHash('#/x/%E0')).toEqual(['x', '%E0']))
})

describe('stockage tolérant', () => {
  it('liste valide', () => expect(lireListe('["a","b"]')).toEqual(['a', 'b']))
  it('absent', () => expect(lireListe(null)).toBeNull())
  it('corrompu', () => {
    expect(lireListe('{oups')).toBeNull()
    expect(lireListe('null')).toBeNull()
    expect(lireListe('{"a":1}')).toBeNull()
  })
  it('filtre les non-chaînes', () => expect(lireListe('["a",1,null,"b"]')).toEqual(['a', 'b']))
})
