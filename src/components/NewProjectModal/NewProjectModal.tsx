/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/utils/api";
import { Dialog, Transition } from "@headlessui/react";
import { Autocomplete, TextField } from "@mui/material";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/router";
import {
  type Dispatch,
  Fragment,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import { Controller, useForm } from "react-hook-form";
import { TextEditor } from "../TextEditor/TextEditor";
import type { TechOutput } from "@/server/api/routers/schema/tech.schema";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";

interface Props {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  initialData?: {
    title: string;
    description: string;
    techs: Tech[];
  };
  onSubmit?: (name: string, description: string, techs: string[]) => Promise<void>;
  onCancel?: () => void;
  mode?: 'create' | 'edit';
}

interface ProjectCreateSubmitProps {
  title: string;
  description: string;
}

interface EditProjectModalProps {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  project: ProjectModel;
  onEdit: (name: string, description: string, techs: string[]) => Promise<void>;
  onCancel?: () => void;
}

interface Tech {
  id: string;
  masterTechId: string;
  tech: {
    id: string;
    label: string;
    imgUrl: string;
  };
}

interface ProjectModel {
  id: string;
  name: string;
  description: string;
  techs: Tech[];
}

export default function NewProjectModal({
  isOpen,
  setIsOpen,
  initialData,
  onSubmit: customSubmit,
  mode = 'create' 
}: Props) {
  const router = useRouter();
  const utils = api.useContext();
  const { id: eventUuid } = router.query;
  const session = useSession();
  const cancelButtonRef = useRef(null);
  const { data, isLoading, isError } = api.techs.getAll.useQuery();
  const [showMissingStackInfo, setShowMissingStackInfo] = useState(false);

  const [selectedTechs, setSelectedTechs] = useState<TechOutput[]>([]);

  const { handleSubmit, register, reset, control } = useForm({
    defaultValues: {
      title: '',
      description: ''
    }
  });

  const { data: adminUsers } = api.users.getAdmins.useQuery(undefined, {
    enabled: isOpen && showMissingStackInfo,
  });

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title || '',
        description: initialData.description || ''
      });
      
      setSelectedTechs(
        initialData.techs?.map((tech: Tech) => ({
          id: tech.masterTechId,
          label: tech.tech.label,
          slug: tech.tech.label.toLowerCase(),
          imgUrl: tech.tech.imgUrl,
          _count: { Tech: 0 }
        })) || []
      );
    } else {
      reset({
        title: '',
        description: ''
      });
      setSelectedTechs([]);
    }
  }, [initialData, reset]);

  const { mutateAsync: createProject } = api.projects.create.useMutation({
    onSuccess: (data) => {
      setIsOpen(false);
      setSelectedTechs([]);
      reset({
        title: '',
        description: ''
      });
      return utils.events.findUnique.invalidate({
        id: data?.eventId,
      });
    },
  });

  const onSubmit = async (data: ProjectCreateSubmitProps) => {
    if (customSubmit) {
      await customSubmit(data.title, data.description, selectedTechs.map(tech => tech.id));
    } else {
      const userId = session?.data?.user?.id;
      const newProjectObj = {
        name: data.title,
        description: data.description,
        techs: selectedTechs.map(tech => tech.id),

        eventId: eventUuid?.toString() || "",
      };
      await createProject(newProjectObj);
    }
  };

  if (isLoading) return null;
  if (isError) return <div>Error!!</div>;

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10"
        initialFocus={cancelButtonRef}
        onClose={setIsOpen}
      >
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative w-full transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:max-w-3xl sm:p-6">
                <Dialog.Title className="mb-5 text-2xl font-bold tracking-tight text-gray-900">
                  {mode === 'edit' ? 'Edit project' : 'Create a project'}
                </Dialog.Title>
                <div className="mt-5 md:col-span-2 md:mt-0">
                  {/* @ts-ignore */}
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="overflow-hidden shadow sm:rounded-md">
                      <div className="bg-white px-4 py-5 sm:p-6">
                        <div className="flex flex-col gap-6">
                          <div className="col-span-6 sm:col-span-3 ">
                            <label
                              htmlFor="title"
                              className="block text-base font-semibold text-gray-900"
                            >
                              Project title
                            </label>
                            <input
                              type="text"
                              id="title"
                              placeholder="Give your project a name"
                              aria-describedby="project-title-hint"
                              {...register("title", {
                                required: true,
                              })}
                              autoComplete="title"
                              className="mt-2 block w-full rounded-lg border-2 border-gray-400 bg-white px-4 py-3 text-xl font-semibold leading-7 text-gray-950 shadow-sm placeholder:font-normal placeholder:text-gray-500 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                            />
                            <p id="project-title-hint" className="mt-2 text-sm text-gray-600">
                              This is the name people will see on your project card.
                            </p>
                          </div>

                          <div className="col-span-6 sm:col-span-3">
                            <Autocomplete
                              multiple
                              id="tags-outlined"
                              value={selectedTechs}
                              onChange={(_, value) => {
                                return setSelectedTechs([...value]);
                              }}
                              options={data ?? []}
                              getOptionLabel={(option) => option.label}
                              isOptionEqualToValue={(option, value) => option.id === value.id}
                              renderOption={(params, option) => (
                                <span
                                  {...params}
                                  className="flex cursor-pointer flex-row gap-4 p-4 hover:bg-gray-100"
                                >
                                  <Image
                                    height={20}
                                    width={25}
                                    src={option.imgUrl}
                                    alt=""
                                  />
                                  <div>{option.label}</div>
                                </span>
                              )}
                              filterSelectedOptions
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Tech for this project"
                                  placeholder="html"
                                />
                              )}
                            />
                          </div>

                          <div className="col-span-6">
                            <button
                              type="button"
                              onClick={() => setShowMissingStackInfo(!showMissingStackInfo)}
                              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
                            >
                              {showMissingStackInfo ? (
                                <ChevronUpIcon className="h-4 w-4" />
                              ) : (
                                <ChevronDownIcon className="h-4 w-4" />
                              )}
                              Looking for a missing stack?
                            </button>

                            {showMissingStackInfo && (
                              <div className="mt-3 rounded-md bg-blue-50 p-4 border border-blue-200">
                                <h4 className="text-sm font-medium text-blue-900 mb-2">
                                  Request New Tech Stacks
                                </h4>
                                <p className="text-xs text-blue-800 mb-3">
                                  If you need a tech stack that's not listed, you can request it by creating a CSV or JSON file with the following format:
                                </p>

                                <div className="space-y-3">
                                  <div className="bg-white p-3 rounded border border-blue-200">
                                    <p className="text-xs font-semibold text-gray-700 mb-1">CSV Format:</p>
                                    <pre className="text-xs text-gray-600 overflow-x-auto">
{`label,slug,imgUrl
React Native,react-native,https://example.com/icon.png`}
                                    </pre>
                                  </div>

                                  <div className="bg-white p-3 rounded border border-blue-200">
                                    <p className="text-xs font-semibold text-gray-700 mb-1">JSON Format:</p>
                                    <pre className="text-xs text-gray-600 overflow-x-auto">
{`[
  {
    "label": "React Native",
    "slug": "react-native",
    "imgUrl": "https://example.com/icon.png"
  }
]`}
                                    </pre>
                                  </div>

                                  <div className="bg-white p-3 rounded border border-blue-200">
                                    <p className="text-xs font-semibold text-gray-700 mb-2">
                                      Send your file to one of our administrators:
                                    </p>
                                    {adminUsers && adminUsers.length > 0 ? (
                                      <ul className="space-y-2">
                                        {adminUsers.map((admin) => (
                                          <li key={admin.id} className="flex items-center gap-2">
                                            <Image
                                              src={admin.image || '/favicon.ico'}
                                              alt={admin.name || 'Admin'}
                                              width={24}
                                              height={24}
                                              className="rounded-full"
                                            />
                                            <div className="flex-1">
                                              <p className="text-xs font-medium text-gray-900">
                                                {admin.name}
                                              </p>
                                              <a
                                                href={`mailto:${admin.email}?subject=SDC - New Tech Stack Request`}
                                                className="text-xs text-blue-600 hover:text-blue-800"
                                              >
                                                {admin.email}
                                              </a>
                                            </div>
                                          </li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <p className="text-xs text-gray-600">
                                        Loading admin contacts...
                                      </p>
                                    )}
                                  </div>

                                  <p className="text-xs text-blue-700">
                                    <strong>Note:</strong> Slug is optional - it will be auto-generated from the label if not provided. 
                                    For best results, use icon URLs from{" "}
                                    <a 
                                      href="https://user-images.githubusercontent.com" 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="underline"
                                    >
                                      user-images.githubusercontent.com
                                    </a>
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="col-span-6">
                            <label
                              htmlFor="description"
                              className="block text-sm font-medium text-gray-700"
                            >
                              Description
                            </label>
                            <Controller
                              name="description"
                              control={control}
                              rules={{ required: "Add a project description." }}
                              render={({ field, fieldState }) => (
                                <>
                                  <TextEditor
                                    name={field.name}
                                    value={field.value}
                                    onChange={event => field.onChange(event.target.value)}
                                  />
                                  {fieldState.error && (
                                    <p role="alert" className="mt-2 text-sm text-red-600">
                                      {fieldState.error.message}
                                    </p>
                                  )}
                                </>
                              )}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-50 px-4 py-3 text-right sm:px-6">
                        <div className="flex justify-end space-x-5">
                          <button
                            type="button"
                            className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                            onClick={() => {
                              setIsOpen(false);
                              if (customSubmit && mode === 'edit') {
                                setSelectedTechs(
                                  (initialData?.techs?.map((tech: Tech) => ({
                                    id: tech.masterTechId,
                                    label: tech.tech.label,
                                    slug: tech.tech.label.toLowerCase(),
                                    imgUrl: tech.tech.imgUrl
                                  })) || [])
                                );
                                reset({
                                  title: initialData?.title || '',
                                  description: initialData?.description || ''
                                });
                              }
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="inline-flex justify-center rounded-md border border-transparent bg-gray-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export function EditProjectModal({ isOpen, setIsOpen, project, onEdit, onCancel }: EditProjectModalProps) {
  const handleCancel = () => {
    setIsOpen(false);
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <NewProjectModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      initialData={{
        title: project.name,
        description: project.description,
        techs: project.techs
      }}
      onSubmit={onEdit}
      onCancel={handleCancel}
      mode="edit"
    />
  );
}
