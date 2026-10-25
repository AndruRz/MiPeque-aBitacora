import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as speciesService from '../services/species/species.service.js';

export const list = asyncHandler(async (req, res) => {
  sendOk(res, await speciesService.listSpecies(req.query));
});

export const search = asyncHandler(async (req, res) => {
  sendOk(res, await speciesService.searchSpecies(req.query.q));
});

export const getOne = asyncHandler(async (req, res) => {
  sendOk(res, { species: await speciesService.getSpecies(req.params.id) });
});

export const getMedia = asyncHandler(async (req, res) => {
  sendOk(res, await speciesService.getSpeciesMedia(req.params.id));
});

export const getSounds = asyncHandler(async (req, res) => {
  sendOk(res, await speciesService.getSpeciesSounds(req.params.id));
});
